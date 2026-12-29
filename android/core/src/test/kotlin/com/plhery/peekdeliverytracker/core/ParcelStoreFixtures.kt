package com.plhery.peekdeliverytracker.core

import java.time.Instant
import java.util.Locale
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import kotlin.coroutines.ContinuationInterceptor
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers

/** The offline lists in memory: a relaunched store given the same instance finds what the first one saved. */
internal class MemoryParcelCacheFiles : ParcelCacheFiles {
    private val files = ConcurrentHashMap<UUID, ByteArray>()
    private val modified = ConcurrentHashMap<UUID, Instant>()

    val saved: Map<UUID, ByteArray>
        get() = HashMap(files)

    override fun read(userId: UUID): ByteArray? = files[userId]

    override fun write(userId: UUID, data: ByteArray) {
        files[userId] = data
        modified[userId] = Instant.now()
    }

    override fun delete(userId: UUID) {
        files.remove(userId)
        modified.remove(userId)
    }

    override fun modifiedAt(userId: UUID): Instant? = modified[userId]

    override fun setModifiedAt(userId: UUID, at: Instant) {
        if (files.containsKey(userId)) modified[userId] = at
    }
}

/** The device's parcels in memory, as DeviceParcelTests keeps them. */
internal class MemoryDeviceParcelStorage : DeviceParcelStorage {
    var parcels: List<DeviceParcel> = emptyList()
    var keys: Map<String, String> = emptyMap()
    var pendingForgets: Map<String, String> = emptyMap()

    override fun load(): DeviceParcelStorage.Contents = DeviceParcelStorage.Contents(parcels, keys, pendingForgets)

    override fun save(parcels: List<DeviceParcel>, keys: Map<String, String>, pendingForgets: Map<String, String>) {
        this.parcels = parcels
        this.keys = keys
        this.pendingForgets = pendingForgets
    }
}

/** The phone's notifications as a test answers for them; `calls` notes what the store asked, in order. */
internal class StubPushNotifications(
    var status: NotificationAuthorizationStatus = NotificationAuthorizationStatus.NotDetermined,
    var granted: Boolean = false,
    override var currentDeviceToken: String? = null,
    override var answeredBefore: Boolean = false,
    override val available: Boolean = true,
) : PushNotifications {
    val calls = mutableListOf<String>()

    /**
     * Run on each registration, after it is noted: where a test hands a token on as the app does once Firebase gives
     * one (`forwardNativePushToken`, `registerDeviceAlerts`).
     */
    var registered: () -> Unit = {}

    override suspend fun authorizationStatus(): NotificationAuthorizationStatus {
        calls += "status"
        return status
    }

    override suspend fun requestAuthorization(): Boolean {
        calls += "request"
        return granted
    }

    override fun registerForRemoteNotifications() {
        calls += "register"
        registered()
    }

    override fun unregisterForRemoteNotifications() {
        calls += "unregister"
    }

    override fun clearDeviceToken() {
        calls += "clear"
        currentDeviceToken = null
    }

    override fun clearAccountNotifications() {
        calls += "clearAccount"
    }
}

/** A NativeVerification on a phone without App Attest, which no test expects to show the browser check. */
internal fun verificationWithoutAppAttest(): NativeVerification {
    val unsupported = NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) })
    return NativeVerification(unsupported, TurnstilePresenter { throw AssertionError("Unexpected browser check") }, emptyMap(), {}, language = { AppLanguage.En })
}

/**
 * `ParcelStore(configuration:session:localizer:transport:device:deviceNotifications:)` as the Swift tests make it: the
 * account's client and the device's parcels both on `transport`, and `scope` a test's
 * `backgroundScope`, where what the store leaves to a `Task` runs. A relaunch passes the first store's `defaults` and
 * `cacheFiles` again, as the iPhone's tests share UserDefaults.standard and the cache's folder.
 */
internal fun testParcelStore(
    configuration: AppConfiguration,
    session: SessionStore,
    transport: HttpTransport,
    scope: CoroutineScope,
    defaults: UserDefaults = MemoryDefaults(),
    cacheFiles: ParcelCacheFiles = MemoryParcelCacheFiles(),
    localizer: Localizer = Localizer(AppLanguage.En),
    region: () -> Locale = { Locale.UK },
    device: DeviceParcels = DeviceParcels(
        if (configuration.mode == AppConfiguration.Mode.Api) DeviceParcelClient.api(configuration, transport, verificationWithoutAppAttest(), region) else null,
        MemoryDeviceParcelStorage(), PostcodeMemory(defaults), scope, region, language = { localizer.language },
    ),
    notifications: PushNotifications = StubPushNotifications(),
    deviceNotifications: DeviceNotificationAccess = DeviceNotificationAccess.system(notifications),
    widgetCenter: WidgetCenter = WidgetCenter {},
    widgetPictures: DeliveryWidgetArtist? = null,
    exportFiles: ExportFiles = ExportFiles { name, _ -> throw AssertionError("Unexpected export $name") },
    analytics: (String, DeliveryAnalytics.Outcome?) -> Unit = { _, _ -> },
    now: () -> Instant = Instant::now,
    appNotices: AppNotices? = null,
    orders: ParcelOrdersStore? = null,
    countCheck: ((String, String?) -> Unit)? = null,
    countFailure: ((String, String) -> Unit)? = null,
): ParcelStore = ParcelStore(
    configuration = configuration,
    session = session,
    localizer = localizer,
    // The answers read on the test's own dispatcher: read on another thread, they'd let the test's clock run on to the
    // next round meanwhile.
    api = DeliveryApiClient(
        configuration, session, transport, verificationWithoutAppAttest(), deviceName = "Synthetic phone", region = region,
        // The client times its waits for checks on the store's clock, a test's own when it sets one.
        now = now, decoding = scope.coroutineContext[ContinuationInterceptor] as? CoroutineDispatcher ?: Dispatchers.Default,
    ),
    device = device,
    defaults = defaults,
    deliveryWidgetStore = DeliveryWidgetSharedStore(defaults),
    cacheFiles = cacheFiles,
    notifications = notifications,
    widgetCenter = widgetCenter,
    widgetPictures = widgetPictures,
    exportFiles = exportFiles,
    region = region,
    scope = scope,
    deviceNotifications = deviceNotifications,
    analytics = analytics,
    now = now,
    appNotices = appNotices,
    noteFileContext = scope.coroutineContext[ContinuationInterceptor] ?: Dispatchers.Default,
    orders = orders,
    countCheck = countCheck ?: { event, _ -> analytics(event, null) },
    countFailure = countFailure ?: { event, _ -> analytics(event, DeliveryAnalytics.Outcome.Error) },
)

