package com.plhery.peekdeliverytracker.ui.deliveries

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.unit.Density
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.SharedParcelDraft
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.screenshot
import com.plhery.peekdeliverytracker.ui.settings.AddByEmailFixtures
import com.plhery.peekdeliverytracker.ui.settings.AssistantsFixtures
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Adding a parcel over the demo's list, signed in, with the iPhone's bars: Add empty, light and dark; a number UPS
 * claims with its name, light and dark; several numbers, and a guest's with the offer to sign in; Mondial Relay's
 * postcode with its country, in English and German; Amazon unable to answer, and a number only an Amazon account
 * follows; a check digit that doesn't add up; the picker over Add; Add saving; a save that failed, and a number in the
 * box already; at the largest Android text size; side by side on a tablet, light and dark, and with the keyboard up;
 * and its other ways under its button, with the keyboard up, light and dark. On synthetic numbers and offers, with the catalog pinned ([pinnedIdentities]) where no
 * Amazon is shown.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class AddParcelScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var view: View
    private lateinit var deliveries: DeliveriesState
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))

    /** The demo's list as the captures show it, with the iPhone's bars, then Add from the +, settled. */
    private fun show(
        dark: Boolean = false,
        fontScale: Float = 1f,
        language: AppLanguage = AppLanguage.En,
        identities: CarrierIdentities = pinnedIdentities,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        val source = FakeDeliveries(DemoCards.parcels(language), reader).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), LocalDeliveriesState provides { deliveries = it }) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = reader, language = language, dark = dark, source = source, identities = identities)
                }
            }
        }
        compose.waitForIdle()
        bars()
        click(ADD_BUTTON)
        settle()
    }

    /** The iPhone's bars, and a keyboard `keyboard` tall over the window's foot. */
    private fun bars(keyboard: Int = 0) {
        compose.runOnUiThread {
            val scale = view.resources.displayMetrics.density
            fun px(points: Int) = (points * scale).toInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, px(62), 0, 0))
                .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, px(24)))
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, px(keyboard)))
                .setVisible(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.navigationBars(), true)
                .setVisible(WindowInsetsCompat.Type.ime(), keyboard > 0)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    /** `number` typed, and the field left for the name. */
    private fun typeAndLeave(number: String) {
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement(number)
        click(ADD_NAME)
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun click(tag: String) {
        compose.onNodeWithTag(tag).performClick()
        compose.waitForIdle()
    }

    /** UPS's number and a name, the name's field left with the keyboard on it. */
    private fun typeShoes() {
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        compose.onNodeWithTag(ADD_NAME).performClick()
        compose.onNodeWithTag(ADD_NAME).performTextInput("Running shoes")
        settle()
    }

    /** Mondial Relay's number, its carrier chosen in the picker, the reader's country beside its postcode. */
    private fun chooseMondialRelay() {
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("76434219")
        click(ADD_CARRIER)
        settle()
        compose.onNodeWithTag(CARRIER_PICKER_SEARCH).performTextInput("Mondial")
        compose.waitForIdle()
        compose.onAllNodesWithTag(carrierPickerRowTag(CarrierId.MondialRelay)).onFirst().performClick()
        settle()
    }

    @Test
    fun empty() {
        show()
        compose.screenshot("add_parcel_empty_light")
    }

    @Test
    fun emptyInDark() {
        show(dark = true)
        compose.screenshot("add_parcel_empty_dark")
    }

    /** Import from shops, adding by email and assistants all offered: Add's other ways under its button. */
    private fun FakeDeliveries.offerEveryWay() {
        shopImportFake.offer = ShopImportFixtures.offer()
        addByEmailClient.offer = AddByEmailFixtures.offer(inbox = null)
        assistantsClient.offer = AssistantsFixtures.offer()
    }

    @Test
    fun theOtherWaysUnderTheButtonWithTheKeyboardUp() {
        show { offerEveryWay() }
        bars(keyboard = KEYBOARD)
        settle()
        compose.screenshot("add_parcel_ways_light")
    }

    @Test
    fun theOtherWaysInDark() {
        show(dark = true) { offerEveryWay() }
        bars(keyboard = KEYBOARD)
        settle()
        compose.screenshot("add_parcel_ways_dark")
    }

    @Test
    fun aCarrierFound() {
        show()
        typeShoes()
        compose.screenshot("add_parcel_found_light")
    }

    @Test
    fun aCarrierFoundInDark() {
        show(dark = true)
        typeShoes()
        compose.screenshot("add_parcel_found_dark")
    }

    @Test
    fun severalNumbers() {
        show()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("Your order ships in two parcels:\nUPS 1Z999AA10123456784\nUPS 1Z999AA10123456793")
        settle()
        compose.screenshot("add_parcel_several_light")
    }

    @Test
    fun severalNumbersForAGuest() {
        show { isGuest = true }
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("Your order ships in two parcels:\nUPS 1Z999AA10123456784\nUPS 1Z999AA10123456793")
        settle()
        compose.screenshot("add_parcel_several_guest_light")
    }

    /** One left out, one Peek follows already, one no carrier's format claims: the day's limit stopped after the first. */
    @Test
    fun severalNumbersStoppedByTheDaysLimit() {
        severalStopped(dark = false)
        compose.screenshot("add_parcel_several_stopped_light")
    }

    @Test
    fun severalNumbersStoppedByTheDaysLimitInDark() {
        severalStopped(dark = true)
        compose.screenshot("add_parcel_several_stopped_dark")
    }

    private fun severalStopped(dark: Boolean) {
        show(dark = dark) {
            parcels.value = parcels.value + parcels.value.first().copy(id = UUID(0, 21), trackingNumber = "LF123436785DE", label = "Mug")
            additionFailures = mapOf("00000000000001" to DeliveryApiError.AllowanceUsed())
        }
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("1Z999AA10123456784\n1Z999AA10123456793\nLF123436785DE\n00000000000001")
        settle()
        click(numberRowTag("1Z999AA10123456793"))
        click(ADD_SAVE)
        settle()
    }

    @Test
    fun severalNumbersAtTheLargestTextSizeInGerman() {
        show(fontScale = 2f, language = AppLanguage.De)
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("1Z999AA10123456784\n00000000000001")
        settle()
        compose.onNodeWithTag(numberRowTag("00000000000001")).performScrollTo()
        settle()
        compose.screenshot("add_parcel_several_accessibility_light")
    }

    /** A number shared while Add is open for an order: whose is it? */
    @Test
    fun aNumberForTheOrderOrAnotherParcel() {
        askWhichParcel()
        compose.screenshot("add_parcel_arriving_light")
    }

    @Test
    fun aNumberForTheOrderOrAnotherParcelInDark() {
        askWhichParcel(dark = true)
        compose.screenshot("add_parcel_arriving_dark")
    }

    @Test
    fun aNumberForTheOrderOrAnotherParcelAtTheLargestTextSizeInGerman() {
        askWhichParcel(fontScale = 2f, language = AppLanguage.De)
        compose.screenshot("add_parcel_arriving_accessibility_light")
    }

    private fun askWhichParcel(dark: Boolean = false, fontScale: Float = 1f, language: AppLanguage = AppLanguage.En) {
        show(dark = dark, fontScale = fontScale, language = language) { parcelOrdersClient.orders = listOf(ParcelOrderFixtures.shoes) }
        click(ADD_CLOSE)
        settle()
        compose.runOnIdle { deliveries.addNumber(ParcelOrderFixtures.shoes) }
        settle()
        compose.runOnIdle { deliveries.addSharedDrafts(listOf(SharedParcelDraft(trackingInput = "1Z999AA10123456784"))) }
        settle()
    }

    @Test
    fun amazonUnableToAnswer() {
        // The bundled catalog, which knows Amazon's numbers: no picker shows here. From a server that serves the guide.
        show(identities = guideIdentities)
        typeAndLeave("FR4829173650")
        compose.screenshot("add_parcel_amazon_light")
    }

    @Test
    fun amazonOnlyAnAccountFollows() {
        val number = "FR4829173650"
        show(identities = guideIdentities) { detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.AmazonLogistics) }
        typeAndLeave(number)
        compose.screenshot("add_parcel_amazon_account_light")
    }

    @Test
    fun aCheckDigitThatDoesNotAddUp() {
        show()
        typeAndLeave("LX1234567B5DE")
        compose.screenshot("add_parcel_typo_light")
    }

    @Test
    fun thePickerOverAdd() {
        show()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        click(ADD_CARRIER)
        settle()
        compose.screenshot("add_parcel_picker_light")
    }

    @Test
    fun saving() {
        show { adding = CompletableDeferred() }
        typeShoes()
        click(ADD_SAVE)
        settle()
        compose.screenshot("add_parcel_saving_light")
    }

    @Test
    fun aPostcodeAndItsCountry() {
        show()
        chooseMondialRelay()
        compose.screenshot("add_parcel_requirements_light")
    }

    @Test
    fun aPostcodeAndItsCountryInGerman() {
        show(language = AppLanguage.De)
        chooseMondialRelay()
        compose.screenshot("add_parcel_requirements_de_light")
    }

    @Test
    fun aSaveThatFailed() {
        show { failure = IllegalStateException("No connection. Try again in a moment.") }
        typeShoes()
        click(ADD_SAVE)
        settle()
        compose.screenshot("add_parcel_error_light")
    }

    @Test
    fun aNumberInTheBoxAlready() {
        show { failure = DeliveryApiError.DuplicateTracking(UUID.fromString("00000000-0000-4000-8000-000000000701")) }
        typeShoes()
        click(ADD_SAVE)
        settle()
        compose.screenshot("add_parcel_duplicate_light")
    }

    @Test
    fun atTheLargestTextSize() {
        show(fontScale = 2f)
        typeShoes()
        compose.screenshot("add_parcel_accessibility_light")
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun sideBySideOnATablet() {
        show()
        typeShoes()
        compose.screenshot("add_parcel_tablet_light")
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun sideBySideOnATabletWithTheKeyboardUp() {
        show()
        typeShoes()
        bars(keyboard = 520)
        settle()
        compose.screenshot("add_parcel_tablet_keyboard_light")
    }

    @Test
    @Config(qualifiers = "w732dp-h412dp-xhdpi")
    fun onAPhoneOnItsSideWithTheKeyboardUpTheTitleScrollsWithTheForm() {
        show()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        bars(keyboard = 200)
        settle()
        compose.screenshot("add_parcel_landscape_keyboard_light")
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun sideBySideOnATabletInDark() {
        show(dark = true)
        compose.screenshot("add_parcel_tablet_dark")
    }
}

/** The iPhone's keyboard on a phone this wide, in points. */
private const val KEYBOARD = 336
