import SwiftUI
import WidgetKit

@main
struct DeliveryTrackerWidgetBundle: WidgetBundle {
    var body: some Widget {
        ParcelListWidget()
        #if os(iOS)
        EarlierParcelListWidget()
        #endif
    }
}
