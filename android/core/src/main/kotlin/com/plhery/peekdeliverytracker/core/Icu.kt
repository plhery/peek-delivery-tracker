package com.plhery.peekdeliverytracker.core

import java.lang.reflect.Method
import java.math.BigDecimal
import java.math.RoundingMode
import java.net.IDN
import java.text.Collator
import java.text.NumberFormat
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Currency
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap

/**
 * The ICU services Foundation reads host names and sorts with, which a JVM has its own version of. A phone has
 * ICU (android.icu). A JVM with ICU4J (com.ibm.icu) on its class path, as the tests have, uses that, so they see what a
 * phone does whichever ran first; a plain JVM has java.net.IDN, which is IDNA 2003, not UTS #46, and
 * java.text.Collator, which passes over spaces and punctuation. Characters are Swift's own, not ICU's
 * (GraphemeBreaking.kt).
 */
object Icu {
    private val packages = listOf("android.icu", "com.ibm.icu")

    /** UTS #46 host names, as Foundation's URL parser converts them. */
    val hostNames: HostNameConverter = packages.firstNotNullOfOrNull { IcuHostNames.from("$it.text") } ?: JdkHostNames

    /** Collation, which Foundation's localized comparisons run on. */
    val collators: CollatorFactory = packages.firstNotNullOfOrNull { IcuCollators.from("$it.text") } ?: JdkCollators

    /** Amounts of money, which Foundation's currency format style writes with ICU. */
    val currencies: CurrencyFormatter = packages.firstNotNullOfOrNull { IcuCurrencies.from(it) } ?: JdkCurrencies

    /** Distances, which Foundation's measurement format style writes with ICU. */
    val lengths: LengthFormatter = packages.firstNotNullOfOrNull { IcuLengths.from(it) } ?: JdkLengths

    /** Lists of names, which Foundation's `ListFormatter` joins with ICU. */
    val lists: ListJoiner = packages.firstNotNullOfOrNull { IcuLists.from("$it.text") } ?: ListJoiner { names, _ -> names.joinToString(", ") }

    /**
     * Lists at their shortest, as the iPhone's `.list(type: .and, width: .narrow)` and the web's `Intl.ListFormat` with
     * `style: 'narrow'` write them ("Wed 25, Thu 26"): ICU's typed `ListFormatter` where the phone has it (Android 13
     * on), else the plain list ([lists]).
     */
    val narrowLists: ListJoiner = packages.firstNotNullOfOrNull { IcuLists.from("$it.text", narrow = true) } ?: lists

    /** Time zones' names, which Foundation's `TimeZone.localizedName(for:locale:)` reads from ICU. */
    val zoneNames: ZoneNamer = packages.firstNotNullOfOrNull { IcuZoneNames.from(it) } ?: JdkZoneNames

    /** How long ago in words, as the web's `Intl.RelativeTimeFormat` writes it; none on a JVM without ICU. */
    val relativeTimes: RelativeTimes? = packages.firstNotNullOfOrNull { IcuRelativeTimes.from("$it.text") }
}

/** The units a relative time is counted in. */
enum class RelativeUnit { Minute, Hour, Day, Week }

/**
 * A time before or after now in a locale's words, a word where it has one: "5 hours ago", "yesterday", "2 weeks ago",
 * as `Intl.RelativeTimeFormat` writes them with `numeric: 'auto'`.
 */
fun interface RelativeTimes {
    fun format(offset: Int, unit: RelativeUnit, locale: Locale): String
}

/** ICU's `RelativeDateTimeFormatter` (android.icu.text, com.ibm.icu.text) with its `RelativeDateTimeUnit`, found by name. */
internal class IcuRelativeTimes private constructor(packageName: String) : RelativeTimes {
    private val formatterClass = Class.forName("$packageName.RelativeDateTimeFormatter")
    private val unitClass = Class.forName("$packageName.RelativeDateTimeFormatter\$RelativeDateTimeUnit")
    private val getInstance = formatterClass.getMethod("getInstance", Locale::class.java)
    private val format = formatterClass.getMethod("format", Double::class.javaPrimitiveType, unitClass)
    private val units = RelativeUnit.entries.associateWith { unitClass.getField(it.name.uppercase(Locale.ROOT)).get(null) }
    private val formatters = ConcurrentHashMap<Locale, Any>()

    override fun format(offset: Int, unit: RelativeUnit, locale: Locale): String {
        val formatter = formatters.getOrPut(locale) { getInstance.invoke(null, locale) }
        // A formatter keeps a number format, which is not safe to share between threads.
        return synchronized(formatter) { format.invoke(formatter, offset.toDouble(), units.getValue(unit)) as String }
    }

    companion object {
        fun from(packageName: String): IcuRelativeTimes? = try {
            IcuRelativeTimes(packageName)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        }
    }
}

/**
 * A time zone's name for the whole year in a locale at `epochMillis` ("Central European Time", "Mitteleuropäische
 * Zeit"), not its summer or winter name: the "vvvv" field, Foundation's `.generic`, the web's `longGeneric`. Null for
 * a zone ICU doesn't know.
 */
fun interface ZoneNamer {
    fun genericName(zoneId: String, locale: Locale, epochMillis: Long): String?
}

/**
 * ICU's `TimeZoneFormat` with its `GENERIC_LONG` style (android.icu.text, com.ibm.icu.text), found by name. Not
 * `TimeZone.getDisplayName(false, LONG_GENERIC, …)`: Android's ICU answers that with the standard name ("Central
 * European Standard Time").
 */
internal class IcuZoneNames private constructor(packageName: String) : ZoneNamer {
    private val zoneClass = Class.forName("$packageName.util.TimeZone")
    private val formatClass = Class.forName("$packageName.text.TimeZoneFormat")
    private val styleClass = Class.forName("$packageName.text.TimeZoneFormat\$Style")
    private val getTimeZone = zoneClass.getMethod("getTimeZone", String::class.java)
    private val getId = zoneClass.getMethod("getID")
    private val getInstance = formatClass.getMethod("getInstance", Locale::class.java)
    private val format = formatClass.getMethod("format", styleClass, zoneClass, Long::class.javaPrimitiveType)
    private val genericLong = styleClass.getField("GENERIC_LONG").get(null)

    override fun genericName(zoneId: String, locale: Locale, epochMillis: Long): String? {
        val zone = getTimeZone.invoke(null, zoneId)
        // ICU answers an id it doesn't know with its unknown zone.
        if (getId.invoke(zone) == "Etc/Unknown") return null
        // ICU keeps one frozen format for each locale, which threads share.
        val formatter = getInstance.invoke(null, locale)
        return (format.invoke(formatter, genericLong, zone, epochMillis) as String?)?.takeIf { it.isNotEmpty() }
    }

    companion object {
        fun from(packageName: String): IcuZoneNames? = try {
            IcuZoneNames(packageName)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        }
    }
}

/** java.time's "vvvv"; null where it has no name but the id. */
private object JdkZoneNames : ZoneNamer {
    override fun genericName(zoneId: String, locale: Locale, epochMillis: Long): String? = runCatching {
        DateTimeFormatter.ofPattern("vvvv", locale).format(Instant.ofEpochMilli(epochMillis).atZone(ZoneId.of(zoneId)))
    }.getOrNull()?.takeIf { it.isNotEmpty() && it != zoneId }
}

/** ICU's `ListFormatter`: "A, B and C" in a locale's words. */
fun interface ListJoiner {
    fun join(names: List<String>, locale: Locale): String
}

/**
 * ICU's `ListFormatter` (android.icu.text, com.ibm.icu.text), found by name: its standard list ("A, B and C"), or with
 * `narrow` its shortest one, which its `Type` and `Width` name.
 */
internal class IcuLists private constructor(packageName: String, narrow: Boolean) : ListJoiner {
    private val formatterClass = Class.forName("$packageName.ListFormatter")
    private val instance: (Locale) -> Any

    init {
        if (narrow) {
            val type = Class.forName("$packageName.ListFormatter\$Type")
            val width = Class.forName("$packageName.ListFormatter\$Width")
            val getInstance = formatterClass.getMethod("getInstance", Locale::class.java, type, width)
            val and = type.enumConstants.first { (it as Enum<*>).name == "AND" }
            val narrowest = width.enumConstants.first { (it as Enum<*>).name == "NARROW" }
            instance = { locale -> getInstance.invoke(null, locale, and, narrowest) }
        } else {
            val getInstance = formatterClass.getMethod("getInstance", Locale::class.java)
            instance = { locale -> getInstance.invoke(null, locale) }
        }
    }

    private val format = formatterClass.getMethod("format", Collection::class.java)
    private val formatters = ConcurrentHashMap<Locale, Any>()

    override fun join(names: List<String>, locale: Locale): String =
        format.invoke(formatters.getOrPut(locale) { instance(locale) }, names) as String

    companion object {
        fun from(packageName: String, narrow: Boolean = false): IcuLists? = try {
            IcuLists(packageName, narrow)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        } catch (_: NoSuchElementException) {
            null
        }
    }
}

/** ICU's UTS #46 processing (`IDNA.nameToASCII`, `nameToUnicode`): the converted name and the `IDNA.Error`s met, by name. */
fun interface HostNameConverter {
    fun convert(name: String, toAscii: Boolean): Pair<String, Set<String>>
}

/**
 * ICU's IDNA with Foundation's options, nontransitional and with the bidi and CONTEXTJ checks, found by name:
 * android.icu and ICU4J (com.ibm.icu) have the same API.
 */
internal class IcuHostNames private constructor(val packageName: String) : HostNameConverter {
    private val idnaClass = Class.forName("$packageName.IDNA")
    private val infoClass = Class.forName("$packageName.IDNA\$Info")
    private val idna: Any = idnaClass.getMethod("getUTS46Instance", Int::class.javaPrimitiveType).invoke(
        null,
        listOf("CHECK_BIDI", "CHECK_CONTEXTJ", "NONTRANSITIONAL_TO_ASCII", "NONTRANSITIONAL_TO_UNICODE")
            .sumOf { idnaClass.getField(it).getInt(null) },
    )
    private val toAscii: Method =
        idnaClass.getMethod("nameToASCII", CharSequence::class.java, StringBuilder::class.java, infoClass)
    private val toUnicode: Method =
        idnaClass.getMethod("nameToUnicode", CharSequence::class.java, StringBuilder::class.java, infoClass)
    private val errors: Method = infoClass.getMethod("getErrors")
    private val newInfo = infoClass.getConstructor()

    override fun convert(name: String, toAscii: Boolean): Pair<String, Set<String>> {
        val info = newInfo.newInstance()
        val result = StringBuilder()
        // Before Unicode 15.1 (ICU 74, Android 15), UTS #46 maps ẞ to "ss"; the iPhone's ICU maps it to ß, which
        // nontransitional processing keeps. Mapping it first gives the newer answer from any ICU.
        (if (toAscii) this.toAscii else toUnicode).invoke(idna, name.replace('\u1E9E', '\u00DF'), result, info)
        return result.toString() to (errors.invoke(info) as Set<*>).map { (it as Enum<*>).name }.toSet()
    }

    companion object {
        fun from(packageName: String): IcuHostNames? = try {
            IcuHostNames(packageName)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        }
    }
}

/** IDNA 2003, which maps a few characters UTS #46 keeps (ß) and checks less. */
private object JdkHostNames : HostNameConverter {
    override fun convert(name: String, toAscii: Boolean): Pair<String, Set<String>> = try {
        (if (toAscii) IDN.toASCII(name, IDN.ALLOW_UNASSIGNED) else IDN.toUnicode(name, IDN.ALLOW_UNASSIGNED)) to emptySet()
    } catch (_: IllegalArgumentException) {
        name to setOf("DISALLOWED")
    }
}

/**
 * ICU's collation for a locale. `strength` is `Collator.PRIMARY`, `SECONDARY` or `TERTIARY`, which ICU numbers
 * alike; `caseLevel` adds a level that tells case apart and nothing else; `numeric` reads runs of digits as
 * numbers, so 2 comes before 10.
 */
fun interface CollatorFactory {
    fun collator(locale: Locale, strength: Int, caseLevel: Boolean, numeric: Boolean): Comparator<String>
}

/** ICU's `Collator`, found by name like `IcuHostNames`. A frozen collator can be shared between threads. */
internal class IcuCollators private constructor(val packageName: String) : CollatorFactory {
    private val collatorClass = Class.forName("$packageName.Collator")
    private val ruleBasedClass = Class.forName("$packageName.RuleBasedCollator")
    private val getInstance = collatorClass.getMethod("getInstance", Locale::class.java)
    private val setStrength = collatorClass.getMethod("setStrength", Int::class.javaPrimitiveType)
    private val setCaseLevel = ruleBasedClass.getMethod("setCaseLevel", Boolean::class.javaPrimitiveType)
    private val setNumeric = ruleBasedClass.getMethod("setNumericCollation", Boolean::class.javaPrimitiveType)
    private val freeze = collatorClass.getMethod("freeze")

    override fun collator(locale: Locale, strength: Int, caseLevel: Boolean, numeric: Boolean): Comparator<String> {
        val collator = getInstance.invoke(null, locale)
        setStrength.invoke(collator, strength)
        if (ruleBasedClass.isInstance(collator)) {
            setCaseLevel.invoke(collator, caseLevel)
            setNumeric.invoke(collator, numeric)
        }
        freeze.invoke(collator)
        // ICU's Collator is a Comparator of the strings it is given.
        @Suppress("UNCHECKED_CAST")
        val comparator = collator as Comparator<Any>
        return Comparator { left, right -> comparator.compare(left, right) }
    }

    companion object {
        fun from(packageName: String): IcuCollators? = try {
            IcuCollators(packageName)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        }
    }
}

/** java.text.Collator, which has no case level, reads digits one by one and passes over spaces and punctuation. */
private object JdkCollators : CollatorFactory {
    override fun collator(locale: Locale, strength: Int, caseLevel: Boolean, numeric: Boolean): Comparator<String> {
        val collator = Collator.getInstance(locale)
        collator.strength = if (caseLevel) Collator.TERTIARY else strength
        return Comparator { left, right -> collator.compare(left, right) }
    }
}

/**
 * ICU's `NumberFormatter` with a currency for a locale. `code` is three ASCII capitals; `fractionDigits`, when
 * given, replaces the currency's own.
 */
fun interface CurrencyFormatter {
    fun format(value: Double, code: String, locale: Locale, fractionDigits: Int?): String
}

/**
 * The grouping Foundation's ICU gives a locale. A phone's ICU may be older: Android 12's still groups a four-digit
 * Italian number ("1.234,50 €"), which the iPhone's CLDR leaves whole, as it does in Spanish, Polish and Portuguese.
 * Asking for it by name keeps every Android version on the iPhone's; English, German and French group from four
 * digits on any ICU, and other locales keep ICU's own.
 */
internal class IcuGrouping(packageName: String) {
    private val strategyClass = Class.forName("$packageName.number.NumberFormatter\$GroupingStrategy")
    private val grouping = Class.forName("$packageName.number.LocalizedNumberFormatter").getMethod("grouping", strategyClass)
    private val leavesFourDigitsWhole = strategyClass.getField("MIN2").get(null)

    fun apply(formatter: Any, locale: Locale): Any =
        if (locale.language in setOf("it", "es", "pl") || (locale.language == "pt" && locale.country == "PT")) {
            grouping.invoke(formatter, leavesFourDigitsWhole)
        } else {
            formatter
        }
}

/** ICU's `NumberFormatter` (android.icu.number, com.ibm.icu.number), found by name. */
internal class IcuCurrencies private constructor(val packageName: String) : CurrencyFormatter {
    private val localized = Class.forName("$packageName.number.LocalizedNumberFormatter")
    private val precisionClass = Class.forName("$packageName.number.Precision")
    private val withLocale = Class.forName("$packageName.number.NumberFormatter").getMethod("withLocale", Locale::class.java)
    private val unit = localized.getMethod("unit", Class.forName("$packageName.util.MeasureUnit"))
    private val precision = localized.getMethod("precision", precisionClass)
    private val fixedFraction = precisionClass.getMethod("fixedFraction", Int::class.javaPrimitiveType)
    private val format = localized.getMethod("format", Double::class.javaPrimitiveType)
    private val currency = Class.forName("$packageName.util.Currency").getMethod("getInstance", String::class.java)
    private val grouping = IcuGrouping(packageName)

    override fun format(value: Double, code: String, locale: Locale, fractionDigits: Int?): String {
        var formatter = grouping.apply(unit.invoke(withLocale.invoke(null, locale), currency.invoke(null, code)), locale)
        if (fractionDigits != null) formatter = precision.invoke(formatter, fixedFraction.invoke(null, fractionDigits))
        return format.invoke(formatter, value).toString()
    }

    companion object {
        fun from(packageName: String): IcuCurrencies? = try {
            IcuCurrencies(packageName)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        }
    }
}

/** java.text's currency format, which groups every thousand and writes a code it does not know before the number. */
private object JdkCurrencies : CurrencyFormatter {
    override fun format(value: Double, code: String, locale: Locale, fractionDigits: Int?): String {
        val currency = runCatching { Currency.getInstance(code) }.getOrNull()
        val format = if (currency != null) {
            NumberFormat.getCurrencyInstance(locale).also { it.currency = currency }
        } else {
            NumberFormat.getNumberInstance(locale).also { it.minimumFractionDigits = 2; it.maximumFractionDigits = 2 }
        }
        if (fractionDigits != null) {
            format.minimumFractionDigits = fractionDigits
            format.maximumFractionDigits = fractionDigits
        }
        val text = format.format(value)
        return if (currency != null) text else "$code\u00A0$text"
    }
}

/**
 * `Measurement(value:unit: .kilometers).formatted(.measurement(width: .abbreviated, usage: .asProvided,
 * numberFormatStyle: .number.precision(.fractionLength(0))).locale(_:))`: ICU's short unit width, in whole numbers.
 */
fun interface LengthFormatter {
    fun format(value: Double, locale: Locale, distanceUnit: DistanceUnit): String
}

/** ICU's `NumberFormatter` with the kilometre unit, found by name like `IcuCurrencies`. */
internal class IcuLengths private constructor(val packageName: String) : LengthFormatter {
    private val localized = Class.forName("$packageName.number.LocalizedNumberFormatter")
    private val precisionClass = Class.forName("$packageName.number.Precision")
    private val unitWidthClass = Class.forName("$packageName.number.NumberFormatter\$UnitWidth")
    private val measureUnitClass = Class.forName("$packageName.util.MeasureUnit")
    private val withLocale = Class.forName("$packageName.number.NumberFormatter").getMethod("withLocale", Locale::class.java)
    private val unit = localized.getMethod("unit", measureUnitClass)
    private val unitWidth = localized.getMethod("unitWidth", unitWidthClass)
    private val precision = localized.getMethod("precision", precisionClass)
    private val format = localized.getMethod("format", Double::class.javaPrimitiveType)
    private val kilometre = measureUnitClass.getField("KILOMETER").get(null)
    private val mile = measureUnitClass.getField("MILE").get(null)
    private val short = unitWidthClass.getField("SHORT").get(null)
    private val whole = precisionClass.getMethod("integer").invoke(null)
    private val grouping = IcuGrouping(packageName)

    /** A formatter for each locale met: ICU's are immutable, so threads share them. */
    private val formatters = ConcurrentHashMap<Pair<Locale, DistanceUnit>, Any>()

    override fun format(value: Double, locale: Locale, distanceUnit: DistanceUnit): String {
        val formatter = formatters.getOrPut(locale to distanceUnit) {
            val measure = if (distanceUnit == DistanceUnit.Miles) mile else kilometre
            grouping.apply(
                precision.invoke(unitWidth.invoke(unit.invoke(withLocale.invoke(null, locale), measure), short), whole),
                locale,
            )
        }
        return format.invoke(formatter, value).toString()
    }

    companion object {
        fun from(packageName: String): IcuLengths? = try {
            IcuLengths(packageName)
        } catch (_: ReflectiveOperationException) {
            null
        } catch (_: LinkageError) {
            null
        }
    }
}

/**
 * The app's seven languages written out as Foundation writes them, for a JVM with no ICU, whose own locale data groups
 * differently. Italian, Spanish, Portuguese (pt-PT, the app's) and Polish leave a four-digit number whole ("1200 km");
 * French puts a narrow no-break space between the groups and before the unit, the others a plain space before it.
 * Another language is written as English is.
 */
internal object JdkLengths : LengthFormatter {
    private class Style(val separator: String, val groupsFourDigits: Boolean, val space: String)

    private val styles = mapOf(
        "en" to Style(",", groupsFourDigits = true, space = " "),
        "de" to Style(".", groupsFourDigits = true, space = " "),
        "fr" to Style("\u202F", groupsFourDigits = true, space = "\u202F"),
        "it" to Style(".", groupsFourDigits = false, space = " "),
        "es" to Style(".", groupsFourDigits = false, space = " "),
        "pt" to Style("\u00A0", groupsFourDigits = false, space = " "),
        "pl" to Style("\u00A0", groupsFourDigits = false, space = " "),
    )

    override fun format(value: Double, locale: Locale, distanceUnit: DistanceUnit): String {
        val style = styles[locale.language] ?: styles.getValue("en")
        if (!value.isFinite()) return (if (value.isNaN()) "NaN" else if (value > 0) "\u221E" else "-\u221E") + style.space + distanceUnit.code
        // Whole kilometres, halves to even, as ICU rounds.
        val whole = BigDecimal(value).setScale(0, RoundingMode.HALF_EVEN)
        val digits = whole.toBigInteger().abs().toString()
        val grouped = if (digits.length < 4 || (digits.length == 4 && !style.groupsFourDigits)) {
            digits
        } else {
            digits.reversed().chunked(3).joinToString(style.separator).reversed()
        }
        return (if (whole.signum() < 0) "-" else "") + grouped + style.space + distanceUnit.code
    }
}
