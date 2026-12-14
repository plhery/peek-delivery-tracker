import UserNotifications

/// Opens a notice another server sent through Peek's relay (`SealedPush`), writes a delivery's time on this device's
/// clock as its push arrives (`DeviceClock`), and leads a link's line with the name this device gave its parcel
/// (`PushNames`). A push it can't read shows as it came.
final class NotificationService: UNNotificationServiceExtension {
    override func didReceive(
        _ request: UNNotificationRequest,
        withContentHandler contentHandler: @escaping (UNNotificationContent) -> Void
    ) {
        guard let content = request.content.mutableCopy() as? UNMutableNotificationContent else {
            contentHandler(request.content)
            return
        }
        SealedPush.reveal(content, keys: SealedPush.storedKeys(in: SealedPush.keysFile()).values)
        let use24HourTime = DeviceClock.uses24HourTime(in: DeviceClock.sharedDefaults())
        if let body = DeviceClock.body(content.userInfo, use24HourTime: use24HourTime) { content.body = body }
        PushNames.lead(content, names: PushNames.stored(in: PushNames.file()))
        contentHandler(content)
    }
}
