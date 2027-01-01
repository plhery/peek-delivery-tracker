package com.plhery.peekdeliverytracker.core

/**
 * A number, and a text that holds one, as the number rules expect them: what a copy, a phone's keyboard or a mail
 * program adds around and inside a number is taken away, and no word or line break changes. The shared engine's
 * plainText.ts reads the same.
 */
internal object PlainText {
    // A date after a dash or a mark: "24.12.2026", "2026-12-24", "12月24日".
    private const val DATE =
        "(?:(?:[0-9]{1,2}\\.[0-9]{1,2}\\.[0-9]{4}|[0-9]{1,2}-[0-9]{1,2}-[0-9]{4}|[0-9]{4}-[0-9]{1,2}-[0-9]{1,2})(?![0-9])|[0-9]{1,2}月)"

    // JavaScript's `\s`.
    private const val SPACE = "\\x{09}-\\x{0D}\\x{20}\\x{A0}\\x{1680}\\x{2000}-\\x{200A}\\x{2028}\\x{2029}\\x{202F}\\x{205F}\\x{3000}\\x{FEFF}"

    // Marks no reader sees, a zero-width space above all, where a page lets a line break. A soft hyphen is inside a word.
    private const val MARKS = "(?:(?!\\x{AD})\\p{Cf})+"

    // The dashes longer than a hyphen, a sentence's as often as a number's.
    const val LONG_DASHES = "\\x{2012}-\\x{2015}\\x{2212}\\x{FE58}"
    private const val LONG = "[$LONG_DASHES]"
    private const val BEHIND = "(?<=[\\p{L}0-9])"

    // The letters and digits a Japanese or Chinese keyboard writes full width.
    private val fullWidth = Regex("[０-９Ａ-Ｚａ-ｚ]")

    // The long-vowel mark, on the same key as a Japanese keyboard's hyphen.
    private val longVowel = Regex("(?<=[0-9])ー(?=[0-9])")
    private val unseen = Regex("\\p{Cf}")

    // The spaces inside a line but the plain one.
    private val wideSpace = Regex("[\\x{A0}\\x{1680}\\x{2000}-\\x{200A}\\x{202F}\\x{205F}\\x{3000}]")
    private val anyDash = Regex("[\\p{Pd}\\x{2212}]")

    // Between two groups of a number that has not had ten characters yet: "1Z99<mark>9AA1<mark>0123". The ten are
    // written out: java.util.regex takes no repeated group in a look-behind.
    private val marksInNumber = Regex(
        "(?<=[0-9][A-Z]{0,3}|(?<![A-Za-z0-9_])[A-Z]{1,4})(?<!${"[A-Za-z0-9][.-]?".repeat(10)})$MARKS(?!$DATE)(?=[A-Z]{0,3}[0-9])",
    )
    private val marksBetween = Regex("$BEHIND$MARKS(?=[\\p{L}0-9])")

    // A no-break hyphen and its like.
    private val hyphen = Regex("$BEHIND[\\x{2010}\\x{2011}\\x{FE63}\\x{FF0D}](?=[\\p{L}0-9])")
    private val longDash = Regex(LONG)

    // Before a digit, or before the country of a postal number: "RR–123456785–DE". The nine digits are written out, as above.
    private val dashInNumber = Regex(
        "$BEHIND$LONG(?=[0-9])" +
            "|(?<=(?<![\\p{L}0-9])[A-Z]{2}${"[$SPACE.$LONG_DASHES-]?[0-9]".repeat(9)})$LONG(?=[A-Z]{2}(?![\\p{L}0-9]))",
    )
    private val dashBeforeDay = Regex(
        "(?:(?:$BEHIND[$SPACE]+|(?<![^$SPACE]))[0-9]{1,2})?$BEHIND$LONG(?=$DATE)[0-9.月-]+(?:日|(?![0-9]))",
    )
    private val dashApart = Regex("[$SPACE]$LONG[$SPACE]")
    private val separators = Regex("[$SPACE.-]")

    private fun isPlain(text: String): Boolean = text.all { it in ' '..'~' }

    private fun narrow(text: String): String = text
        .replace(fullWidth) { (it.value[0].code - 0xFEE0).toChar().toString() }
        .replace(longVowel, "-")
        .replace(unseen, "")
        .replace(wideSpace, " ")

    /**
     * A number without the marks no reader sees (a zero-width space, the direction marks a phone copies with it, a soft
     * hyphen), with plain spaces and hyphens, and with plain letters and digits: "１２３４－５６７８" reads "1234-5678".
     */
    fun number(raw: String): String = if (isPlain(raw)) raw else narrow(raw).replace(anyDash, "-")

    /**
     * A text as [number] reads a number, but for what can part a number from the next word: an unseen mark is a space
     * there ("1Z999AA10123456784<mark>Delivered"), and a long dash stays ("1234567891—keep it").
     */
    fun text(raw: String): String =
        if (isPlain(raw)) raw else narrow(raw.replace(marksBetween, " ")).replace(hyphen, "-")

    /** The text with the marks inside a number's groups left out, null without one: "1Z99<mark>9AA1<mark>0123". */
    fun withoutMarksInNumbers(text: String): String? =
        if (isPlain(text)) null else text.replace(marksInNumber, "").takeIf { it != text }

    /** A text whose long dash can be a number's ([dashReadings]), with the dash as a line's end and as a number's hyphen. */
    class DashReadings(val parted: String, val joined: String)

    /**
     * The two readings of a text whose long dash stands before a digit or a postal number's country, null without one:
     * the dash parts two things as a line's end does, in "1234567891–2 boxes", or it is a number's hyphen, as in
     * "810–12345675". A day behind a dash is neither, so it is left out: "123456789012–24.12.2026", "24–26.12.2026".
     */
    fun dashReadings(text: String): DashReadings? {
        if (isPlain(text)) return null
        val undated = text.replace(dashBeforeDay, "")
        val joined = undated.replace(dashInNumber, "-")
        return if (joined == text) null else DashReadings(undated.replace(dashInNumber, "\n"), joined)
    }

    /** Whether a long dash stands between two spaces, so that it is a sentence's: "1234567891 – 24.12.2026". */
    fun holdsDashApart(text: String): Boolean = dashApart.containsMatchIn(text)

    /** Whether a number holds a long dash. */
    fun holdsLongDash(number: String): Boolean = longDash.containsMatchIn(number)

    /**
     * Whether a long dash stands beside the number in the text, so that what is behind the dash can be a part of it. The
     * number may be printed in groups there: "1234 5678 9012–3" for 123456789012.
     */
    fun besideDash(text: String, number: String): Boolean {
        val characters = number.replace(separators, "").map { Regex.escape(it.toString()) }
        val printed = Regex(characters.joinToString("$separators*"), RegexOption.IGNORE_CASE).find(text) ?: return false
        return listOfNotNull(text.getOrNull(printed.range.first - 1), text.getOrNull(printed.range.last + 1))
            .any { holdsLongDash(it.toString()) }
    }
}
