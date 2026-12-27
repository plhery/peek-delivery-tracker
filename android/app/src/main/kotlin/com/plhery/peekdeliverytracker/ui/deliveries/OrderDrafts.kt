package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.UUID

/**
 * What is being typed on the orders' pages, by the order's id ([OrderDraft]).
 *
 * The source holds it for the launch, as [PageWork] holds the pages' changes: a page drawn again, as the window is made
 * again (a rotation) or the page moves between over the list and beside it (a fold), goes on from the same words. They
 * stay as the page closes, for the page opened again, and go once added or saved, as the reader cancels, and with their
 * order ([forget], [keepOnly]).
 */
@Stable
class OrderDrafts {
    private val drafts = HashMap<UUID, OrderDraft>()

    fun of(order: UUID): OrderDraft = drafts.getOrPut(order) { OrderDraft() }

    /** The order went: its note stops being written, on the page on its way out too. */
    fun forget(order: UUID) {
        drafts.remove(order)?.cancelNote()
    }

    /** Only [orders] are left: the drafts of any other go with it. */
    fun keepOnly(orders: Collection<UUID>) = (drafts.keys - orders.toSet()).forEach(::forget)
}

/** What is being typed on an order's page: its number, and its note while it is being written in place. */
@Stable
class OrderDraft {
    val number = TextFieldState()

    /** The note being written, from its pen or the ••• menu's "Add a note", until saved or cancelled; else none. */
    var note: TextFieldState? by mutableStateOf(null)
        private set

    /** Starts writing the note from the one [kept]; one being written goes on. */
    fun writeNote(kept: String?) {
        if (note == null) note = TextFieldState(kept.orEmpty())
    }

    fun cancelNote() {
        note = null
    }

    /** The order has [text] for its note now: it is written, unless other words were typed since, on the page opened again. */
    fun noteSaved(text: String) {
        if (note?.text?.contentEquals(text) == true) note = null
    }
}
