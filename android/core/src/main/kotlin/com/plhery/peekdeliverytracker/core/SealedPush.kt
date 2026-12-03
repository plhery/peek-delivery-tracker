package com.plhery.peekdeliverytracker.core

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import java.math.BigInteger
import java.security.KeyFactory
import java.security.KeyPairGenerator
import java.security.SecureRandom
import java.security.interfaces.ECPrivateKey
import java.security.interfaces.ECPublicKey
import java.security.spec.ECGenParameterSpec
import java.security.spec.ECParameterSpec
import java.security.spec.ECPoint
import java.security.spec.ECPrivateKeySpec
import java.security.spec.ECPublicKeySpec
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.KeyAgreement
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * A notice another server sends this phone through Peek's relay, as iOS's SealedPush opens it. The server encrypts it
 * to this phone's Web Push keys (RFC 8291, aes128gcm) as it would for any UnifiedPush device, and the relay passes it on
 * through FCM as `sealed`, beside a line the phone shows when it can't open it. Only this phone holds the keys, one set
 * for each server it uses.
 */
object SealedPush {
    /** This phone's Web Push keys for one server: its P-256 key pair and 16 bytes of auth secret. */
    class Keys(val privateKey: ByteArray, val publicKey: ByteArray, val auth: ByteArray) {
        /** The public key a server encrypts to, uncompressed, in unpadded base64url. */
        val p256dh: String get() = base64Url(publicKey)

        val authString: String get() = base64Url(auth)

        /** The keys in one run of bytes, to keep: the private key's 32 bytes, the public key's 65, the auth secret's 16. */
        val encoded: ByteArray get() = privateKey + publicKey + auth

        override fun equals(other: Any?): Boolean = other is Keys && other.encoded.contentEquals(encoded)

        override fun hashCode(): Int = encoded.contentHashCode()

        companion object {
            fun make(random: SecureRandom = SecureRandom()): Keys {
                val generator = KeyPairGenerator.getInstance("EC").apply { initialize(ECGenParameterSpec("secp256r1"), random) }
                val pair = generator.generateKeyPair()
                val point = (pair.public as ECPublicKey).w
                return Keys(
                    privateKey = fixed((pair.private as ECPrivateKey).s),
                    publicKey = byteArrayOf(4) + fixed(point.affineX) + fixed(point.affineY),
                    auth = ByteArray(16).also(random::nextBytes),
                )
            }

            /** The keys [encoded] kept, or null for bytes that aren't. */
            fun decoded(bytes: ByteArray): Keys? = if (bytes.size != 113 || bytes[32] != 4.toByte()) null else Keys(
                bytes.copyOfRange(0, 32), bytes.copyOfRange(32, 97), bytes.copyOfRange(97, 113),
            )
        }
    }

    /**
     * A push's data as the app posts it: a relayed notice's own fields once [keys] open `sealed`; the relay's line
     * without `sealed` when they can't, or there are none; any other push as it came.
     */
    fun fields(data: Map<String, String>, keys: Keys?): Map<String, String> {
        val sealed = data["sealed"] ?: return data
        val plain = keys?.let { set -> data(sealed)?.let { open(it, set) } } ?: return data - "sealed"
        return try {
            Json.parseToJsonElement(plain.decodeToString()).jsonObject.mapValues { (_, value) -> (value as? JsonPrimitive)?.content ?: value.toString() }
        } catch (_: Exception) {
            data - "sealed"
        }
    }

    /**
     * A Web Push message in a single aes128gcm record (RFC 8188) opened with the keys it was encrypted to (RFC 8291), or
     * null when it isn't one or they aren't its keys.
     */
    fun open(message: ByteArray, keys: Keys): ByteArray? {
        if (message.size <= HEADER) return null
        val salt = message.copyOfRange(0, 16)
        val recordSize = message.copyOfRange(16, 20).fold(0L) { size, byte -> size shl 8 or (byte.toLong() and 0xff) }
        val idLength = message[20].toInt() and 0xff
        if (idLength != 65 || message.size <= HEADER + idLength + 16 || message.size - HEADER - idLength > recordSize) return null
        val senderKey = message.copyOfRange(HEADER, HEADER + idLength)
        return try {
            val shared = KeyAgreement.getInstance("ECDH").run {
                init(privateKey(keys.privateKey))
                doPhase(publicKey(senderKey), true)
                generateSecret()
            }
            val info = "WebPush: info".toByteArray() + 0.toByte() + keys.publicKey + senderKey
            val secret = hkdf(keys.auth, shared, info, 32)
            val key = hkdf(salt, secret, "Content-Encoding: aes128gcm".toByteArray() + 0.toByte(), 16)
            val nonce = hkdf(salt, secret, "Content-Encoding: nonce".toByteArray() + 0.toByte(), 12)
            val plain = Cipher.getInstance("AES/GCM/NoPadding").run {
                init(Cipher.DECRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, nonce))
                doFinal(message, HEADER + idLength, message.size - HEADER - idLength)
            }
            // The last record ends with 2, then any padding of zeros.
            var end = plain.size
            while (end > 0 && plain[end - 1] == 0.toByte()) end--
            if (end == 0 || plain[end - 1] != 2.toByte()) null else plain.copyOf(end - 1)
        } catch (_: Exception) {
            null
        }
    }

    fun base64Url(bytes: ByteArray): String = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)

    fun data(base64Url: String): ByteArray? = try {
        Base64.getUrlDecoder().decode(base64Url.trimEnd('='))
    } catch (_: IllegalArgumentException) {
        null
    }

    /** The salt, the record size and the key id's length before the key id. */
    private const val HEADER = 21

    private val curve: ECParameterSpec by lazy {
        val generator = KeyPairGenerator.getInstance("EC").apply { initialize(ECGenParameterSpec("secp256r1")) }
        (generator.generateKeyPair().public as ECPublicKey).params
    }

    private fun privateKey(bytes: ByteArray) = KeyFactory.getInstance("EC").generatePrivate(ECPrivateKeySpec(BigInteger(1, bytes), curve))

    private fun publicKey(bytes: ByteArray) = KeyFactory.getInstance("EC").generatePublic(
        ECPublicKeySpec(ECPoint(BigInteger(1, bytes.copyOfRange(1, 33)), BigInteger(1, bytes.copyOfRange(33, 65))), curve),
    )

    private fun hmac(key: ByteArray, data: ByteArray): ByteArray = Mac.getInstance("HmacSHA256").run {
        init(SecretKeySpec(key, "HmacSHA256"))
        doFinal(data)
    }

    /** HKDF-SHA256 (RFC 5869) for one block of output at most. */
    private fun hkdf(salt: ByteArray, ikm: ByteArray, info: ByteArray, length: Int): ByteArray =
        hmac(hmac(salt, ikm), info + 1.toByte()).copyOf(length)

    /** A coordinate or a scalar in 32 bytes, as P-256 writes them. */
    private fun fixed(value: BigInteger): ByteArray {
        val bytes = value.toByteArray().takeLast(32).toByteArray()
        return ByteArray(32 - bytes.size) + bytes
    }
}
