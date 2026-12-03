package com.plhery.peekdeliverytracker.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Test
import java.math.BigInteger
import java.security.KeyFactory
import java.security.KeyPairGenerator
import java.security.interfaces.ECPublicKey
import java.security.spec.ECGenParameterSpec
import java.security.spec.ECPoint
import java.security.spec.ECPublicKeySpec
import javax.crypto.Cipher
import javax.crypto.KeyAgreement
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/** A notice another server sends through Peek's relay, as `web-push` (the servers' own library) encrypts it. */
class SealedPushTests {
    private fun data(text: String): ByteArray = requireNotNull(SealedPush.data(text))

    // The same synthetic keys and notice as the iPhone's SealedPushTests.
    private val keys = SealedPush.Keys(
        privateKey = data("842tPQw2lnvLadPh8BZlNbXnEaCLwjFGpHw1PFSjCEw"),
        publicKey = data("BDytcCdeNF20c6qKh9yUtjG2bdxSshZJ3n98xHDR0hNa29qSypZaFQSP9ZTTVHX7Ce16afT2fP__aPurgXNVJ2g"),
        auth = data("ymdUbB3ZMp7zrRZ1MAKJ2A"),
    )
    private val message = "TjzmHgZwZ3AeSw8LwKAVCAAAEABBBDY89Ho4laqb2MoS1Uu_q6IkYzMSbMwM-jp5s7TP-OMwQKWQgSSiH8LGFgB4R0WqwCim5KhIA2CdNP5sbratPz7rVMbdJ_2UqSkBqBM80XOe0-sk353MWUZrwbFr1d3rZeNT6Pe1GpsUIsvV48P7syLEulF_V7LQFl3HQquVmMQCNBIaV6_lPUmEKP_S2JyJfg8xJ94ysN7HRooXktysjsuGr4DG1ti31re49HGElX8M3UzlObjJ8tTwh-Qnqru5Vhde0nbi7DzUGr6mH86le3vvF7-3"
    private val notice = """{"title":"Delivered","body":"Left at the door","parcel_id":"11111111-2222-4333-8444-555555555555","scan_at":"2026-12-03T09:15:00Z"}"""

    @Test
    fun onlyThisPhonesKeysOpenWhatTheServerSealed() {
        val sealed = data(message)
        assertEquals(notice, SealedPush.open(sealed, keys)?.decodeToString())
        assertNull("Another phone's keys", SealedPush.open(sealed, SealedPush.Keys.make()))
        assertNull(SealedPush.open(sealed, SealedPush.Keys(keys.privateKey, keys.publicKey, ByteArray(16))))
        val changed = sealed.copyOf().also { it[it.size - 20] = (it[it.size - 20].toInt() xor 1).toByte() }
        assertNull(SealedPush.open(changed, keys))
        assertNull(SealedPush.open(sealed.copyOf(80), keys))
    }

    @Test
    fun aRelayedNoticeIsPostedWithItsOwnFieldsOrElseTheRelaysLine() {
        val relayed = mapOf("title" to "Parcel update", "body" to "Tap to see what’s new", "sealed" to message)
        val opened = mapOf(
            "title" to "Delivered", "body" to "Left at the door", "parcel_id" to "11111111-2222-4333-8444-555555555555",
            "scan_at" to "2026-12-03T09:15:00Z",
        )
        assertEquals(opened, SealedPush.fields(relayed, keys))
        val line = mapOf("title" to "Parcel update", "body" to "Tap to see what’s new")
        assertEquals(line, SealedPush.fields(relayed, SealedPush.Keys.make()))
        assertEquals("No keys kept for this server", line, SealedPush.fields(relayed, null))
        assertEquals("Too large to pass on", line, SealedPush.fields(line, keys))
        val push = mapOf("title" to "Books", "parcel_id" to "p1")
        assertSame(push, SealedPush.fields(push, keys))
    }

    @Test
    fun keysMadeOnThePhoneOpenWhatIsSealedToThemAndAreKeptInOneRunOfBytes() {
        val made = SealedPush.Keys.make()
        assertEquals(87, made.p256dh.length)
        assertEquals(22, made.authString.length)
        assertEquals(notice, SealedPush.open(seal(notice.encodeToByteArray(), made), made)?.decodeToString())
        assertEquals(made, SealedPush.Keys.decoded(made.encoded))
        assertNull(SealedPush.Keys.decoded(ByteArray(12)))
    }

    /** What a server sends a UnifiedPush device: RFC 8291's aes128gcm in one record, from a key pair of its own. */
    private fun seal(plain: ByteArray, to: SealedPush.Keys): ByteArray {
        val sender = KeyPairGenerator.getInstance("EC").apply { initialize(ECGenParameterSpec("secp256r1")) }.generateKeyPair()
        val point = (sender.public as ECPublicKey).w
        val senderKey = byteArrayOf(4) + fixed(point.affineX) + fixed(point.affineY)
        val receiver = KeyFactory.getInstance("EC").generatePublic(
            ECPublicKeySpec(ECPoint(BigInteger(1, to.publicKey.copyOfRange(1, 33)), BigInteger(1, to.publicKey.copyOfRange(33, 65))), (sender.public as ECPublicKey).params),
        )
        val shared = KeyAgreement.getInstance("ECDH").run {
            init(sender.private)
            doPhase(receiver, true)
            generateSecret()
        }
        val salt = ByteArray(16) { it.toByte() }
        val secret = hkdf(to.auth, shared, "WebPush: info".toByteArray() + 0.toByte() + to.publicKey + senderKey, 32)
        val key = hkdf(salt, secret, "Content-Encoding: aes128gcm".toByteArray() + 0.toByte(), 16)
        val nonce = hkdf(salt, secret, "Content-Encoding: nonce".toByteArray() + 0.toByte(), 12)
        val body = Cipher.getInstance("AES/GCM/NoPadding").run {
            init(Cipher.ENCRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, nonce))
            doFinal(plain + 2.toByte() + ByteArray(3))
        }
        return salt + byteArrayOf(0, 0, 16, 0) + 65.toByte() + senderKey + body
    }

    private fun hkdf(salt: ByteArray, ikm: ByteArray, info: ByteArray, length: Int): ByteArray {
        fun hmac(key: ByteArray, data: ByteArray) = Mac.getInstance("HmacSHA256").run {
            init(SecretKeySpec(key, "HmacSHA256"))
            doFinal(data)
        }
        return hmac(hmac(salt, ikm), info + 1.toByte()).copyOf(length)
    }

    private fun fixed(value: BigInteger): ByteArray {
        val bytes = value.toByteArray().takeLast(32).toByteArray()
        return ByteArray(32 - bytes.size) + bytes
    }
}
