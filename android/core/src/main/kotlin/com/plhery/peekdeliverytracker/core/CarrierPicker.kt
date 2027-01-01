package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import java.util.Locale

// The logic of CarrierPicker.swift that the carrier catalog's tests cover.

/**
 * What the carrier pickers show: search over names, other names and countries, the A–Z sections, and the
 * carriers someone used before. Mirrors `src/lib/carrierPicker.ts`.
 */
object CarrierPickerSearch {
    data class Result(
        val carrier: CarrierId,
        val score: Double,
        /** Character offsets of the query in the name, when the name itself matched. */
        val highlight: IntRange?,
        /** The other name that matched, when only that name did. */
        val alias: String?,
    )

    data class LetterSection(val letter: String, val carriers: List<CarrierId>)

    /**
     * The catalog's selectable carriers as the picker lists and searches them in one language: in the reader's
     * alphabetical order, and each name, other name and country name folded once, as `match` folds them again for
     * each query on the iPhone, so a letter typed folds only the query. Built again for another catalog or language.
     */
    class Index(internal val catalog: CarrierCatalog, internal val language: AppLanguage) {
        private val carriers = catalog.selectableCarriers
        private val definitions = carriers.map { catalog.info(it, language) }

        /** How many carriers the picker offers (`catalog.selectableCarriers.count`). */
        val size: Int get() = carriers.size

        /** The carriers in the reader's alphabetical order (`compare`), those it calls equal in the catalog's. */
        internal val alphabetical: List<Int> = LocalizedComparison.Loose.comparator(language.locale).let { comparator ->
            carriers.indices.sortedWith { left, right -> comparator.compare(definitions[left].displayName, definitions[right].displayName) }
        }

        internal fun carrier(position: Int): CarrierId = carriers[position]

        internal fun displayName(position: Int): String = definitions[position].displayName

        /** Folded at the first search, in the catalog's order. */
        internal val entries: List<Entry> by lazy {
            val ranks = IntArray(carriers.size)
            alphabetical.forEachIndexed { rank, position -> ranks[position] = rank }
            val names = countryNames(language)
            val countries = HashMap<String, List<Characters>>()
            carriers.indices.map { position ->
                val definition = definitions[position]
                val aliases = definition.aliases ?: emptyList()
                Entry(
                    carriers[position],
                    ranks[position],
                    listOfNotNull(definition.displayName, definition.latinName).map { Characters(fold(it)) to Characters(compact(it)) },
                    aliases,
                    aliases.map { Characters(fold(it)) },
                    aliases.map { Characters(compact(it)) },
                    (definition.countries ?: emptyList()).flatMap { code ->
                        countries.getOrPut(code) { names(code).map { Characters(fold(it)) } }
                    },
                    listOfNotNull(definition.trackingUrlTemplate, definition.trackingSearchUrl, definition.helpUrl).map(::host).distinct(),
                )
            }
        }
    }

    /** A carrier's names folded for `match`, and the hosts of its own pages; [rank] is its place in the reader's alphabetical order. */
    internal class Entry(
        val carrier: CarrierId,
        val rank: Int,
        /** Its name, then the Latin one that stands under a name in the reader's own writing: each folded, then compact. */
        val names: List<Pair<Characters, Characters>>,
        val aliases: List<String>,
        val foldedAliases: List<Characters>,
        val compactAliases: List<Characters>,
        val countryNames: List<Characters>,
        val hosts: List<String>,
    )

    /**
     * A string and where each of its Characters ends, so that matching compares Characters, as Swift's `Array(text)`
     * does, without splitting the string again for each query.
     */
    internal class Characters(val text: String) {
        // None where each UTF-16 unit is a Character, as `characters()` splits ASCII without CR.
        private val ends: IntArray? = if (text.all { it.code < 0x80 && it != '\r' }) null else characterEnds(text)

        val count: Int get() = ends?.size ?: text.length

        private fun end(index: Int): Int = ends?.get(index) ?: (index + 1)

        private fun start(index: Int): Int = if (index == 0) 0 else end(index - 1)

        fun character(index: Int): String = text.substring(start(index), end(index))

        /** Whether `needle`'s Characters are this text's from `index` on. */
        fun matches(needle: Characters, index: Int): Boolean {
            if (needle.count == 0) return true
            val from = start(index)
            if (end(index + needle.count - 1) - from != needle.text.length) return false
            if (!text.regionMatches(from, needle.text, 0, needle.text.length)) return false
            if (ends == null && needle.ends == null) return true
            return (0 until needle.count - 1).all { end(index + it) - from == needle.end(it) }
        }

        fun startsWith(prefix: Characters): Boolean = prefix.count <= count && matches(prefix, 0)

        fun contains(other: Characters): Boolean = offset(other, this, startingWord = false) != null
    }

    /** Lower case without accents, one character for each character, so a match can be highlighted. */
    fun fold(value: String): String {
        // ASCII folds to its lower case, as each of its characters does on its own.
        if (value.all { it.code < 0x80 }) return value.lowercase()
        val folded = StringBuilder(value.length)
        for (character in value.characters()) folded.append(foldCharacter(character))
        return folded.toString()
    }

    private fun foldCharacter(character: String): String {
        if (character.length == 1 && character[0].code < 0x80) return character.lowercase()
        // Foundation's diacritic- and case-insensitive folding: marks dropped from the decomposed form, then
        // full case folding, which upper-then-lower casing gives for the letters it changes.
        val folded = character.nfd().withoutNonspacingMarks().uppercase().lowercase()
        return if (folded.characterCount == 1) folded else character
    }

    /** The text without its nonspacing marks (general category Mn). */
    private fun String.withoutNonspacingMarks(): String {
        val kept = StringBuilder(length)
        var index = 0
        while (index < length) {
            val scalar = codePointAt(index)
            if (Character.getType(scalar).toByte() != Character.NON_SPACING_MARK) kept.appendCodePoint(scalar)
            index += Character.charCount(scalar)
        }
        return kept.toString()
    }

    private fun isLetterOrDigit(character: String): Boolean = character.isLetterCharacter || character.isNumberCharacter

    private fun compact(value: String): String = fold(value).characters().filter(::isLetterOrDigit).joinToString("")

    /** The first match of `query` in `text`, as a character offset; only one that starts a word when asked. */
    private fun offset(query: Characters, text: Characters, startingWord: Boolean): Int? {
        if (query.count == 0 || query.count > text.count) return null
        for (index in 0..(text.count - query.count)) {
            if (!text.matches(query, index)) continue
            if (!startingWord || index == 0 || !isLetterOrDigit(text.character(index - 1))) return index
        }
        return null
    }

    /**
     * `match`: how well a carrier answers the query, [folded] trimmed and [squeezed] to its letters and digits, its
     * score lowered by [bonus].
     */
    private fun match(entry: Entry, folded: Characters, squeezed: Characters, bonus: Double): Result? {
        fun lit(start: Int, score: Double) = Result(entry.carrier, score - bonus, start until start + folded.count, null)
        fun plain(score: Double, alias: String? = null) = Result(entry.carrier, score - bonus, null, alias)
        val aliases = entry.aliases.indices
        entry.names.forEachIndexed { index, (name, compactName) ->
            fun found(start: Int, score: Double) = if (index == 0) lit(start, score) else plain(score)
            if (name.startsWith(folded)) return found(0, 0.0)
            offset(folded, name, startingWord = true)?.let { word -> if (word > 0) return found(word, 1.0) }
            if (squeezed.count > 0 && compactName.startsWith(squeezed)) return plain(1.5)
        }
        aliases.firstOrNull {
            offset(folded, entry.foldedAliases[it], startingWord = true) != null ||
                (squeezed.count > 0 && entry.compactAliases[it].startsWith(squeezed))
        }?.let { return plain(2.0, alias = entry.aliases[it]) }
        entry.names.forEachIndexed { index, (name, compactName) ->
            offset(folded, name, startingWord = false)?.let { inside -> if (inside > 0) return if (index == 0) lit(inside, 3.0) else plain(3.0) }
            if (squeezed.count > 1 && compactName.contains(squeezed)) return plain(3.5)
        }
        aliases.firstOrNull { entry.foldedAliases[it].contains(folded) }?.let { return plain(4.0, alias = entry.aliases[it]) }
        val inCountry = entry.countryNames.any { offset(folded, it, startingWord = true) != null }
        return if (inCountry) plain(5.0) else null
    }

    /** What is typed or pasted as a web address, with or without its scheme: "st. " is still a name. */
    private val address = Regex("""^(https?://)?([\p{L}\p{N}-]+\.)+\p{L}{2,}(:\d+)?([/?#]\S*)?$""", RegexOption.IGNORE_CASE)

    /** The host of a web address, with or without its scheme and without its "www.". */
    private fun host(address: String): String =
        address.substringAfter("://").takeWhile { it !in "/?#:" }.lowercase().removePrefix("www.")

    /**
     * The carriers whose site a pasted address is on: the one a tracking page's address names, then the ones with a page
     * (to track on, to type a number in or for help) on that very host, then on another of the same site ("dpd.de" for
     * tracking.dpd.de).
     */
    private fun atAddress(query: String, index: Index): List<Pair<Result, Int>> {
        if (!address.matches(query)) return emptyList()
        val host = host(query)
        val linked = index.catalog.parse(query).carrier
        return index.entries.mapNotNull { entry ->
            val score = when {
                entry.carrier == linked -> -2.0
                host in entry.hosts -> -1.0
                entry.hosts.any { it.endsWith(".$host") || host.endsWith(".$it") } -> -0.5
                else -> return@mapNotNull null
            }
            Result(entry.carrier, score, highlight = null, alias = null) to entry.rank
        }
    }

    /**
     * Carriers matching a query, best first: the name's start, a word in it, an other name ("Colissimo",
     * "Hugger"), anywhere in the name, then a country. The carriers that fit the number rank a little higher. The address
     * of a tracking page, or of a carrier's site, finds the carriers it belongs to.
     */
    fun search(
        query: String,
        catalog: CarrierCatalog,
        language: AppLanguage,
        preferred: Set<CarrierId> = emptySet(),
    ): List<Result> = search(query, Index(catalog, language), preferred)

    /** [search] over an [Index] kept from one query to the next. */
    fun search(query: String, index: Index, preferred: Set<CarrierId> = emptySet()): List<Result> {
        val trimmed = query.trimmingWhitespacesAndNewlines()
        val folded = Characters(fold(trimmed))
        if (folded.count == 0) return emptyList()
        val squeezed = Characters(compact(query))
        val found = atAddress(trimmed, index).toMutableList()
        if (found.isEmpty()) for (entry in index.entries) {
            val result = match(entry, folded, squeezed, if (entry.carrier in preferred) 0.3 else 0.0) ?: continue
            found += result to entry.rank
        }
        // Equal scores in the reader's alphabetical order, the index's.
        return found.sortedWith { (left, leftRank), (right, rightRank) ->
            if (left.score != right.score) left.score.compareTo(right.score) else leftRank.compareTo(rightRank)
        }.map { it.first }
    }

    /** Every name a country is searched by: the reader's and the English one. */
    fun countryNames(language: AppLanguage): (String) -> List<String> = { code ->
        val local = TrackingLocation.countryName(code, language)
        val english = TrackingLocation.countryName(code, AppLanguage.En)
        if (local == english) listOf(local) else listOf(local, english)
    }

    /** The first Chinese character of each Latin letter, as pinyin orders them: no syllable starts with I, U or V. */
    private val pinyinStarts = listOf(
        "A" to "吖", "B" to "丷", "C" to "嚓", "D" to "咑", "E" to "妸", "F" to "发", "G" to "旮", "H" to "哈", "J" to "丌",
        "K" to "咔", "L" to "垃", "M" to "呣", "N" to "拏", "O" to "喔", "P" to "妑", "Q" to "七", "R" to "呥", "S" to "仨",
        "T" to "他", "W" to "屲", "X" to "夕", "Y" to "丫", "Z" to "帀",
    )
    private val pinyin by lazy { LocalizedComparison.Plain.comparator(Locale.forLanguageTag("zh-Hans-u-co-pinyin")) }

    /**
     * Characters that open carriers' names with another reading than their usual one: 厦门 is Xiamen, 长江 Changjiang, 重庆
     * Chongqing, 秘鲁 Bilu (Peru).
     */
    private val readInNames = mapOf("厦" to "X", "廈" to "X", "长" to "C", "長" to "C", "重" to "C", "秘" to "B")

    /**
     * The letter a name is filed under: its first, without accents, and for a Chinese character the first of its pinyin
     * (中 under Z).
     */
    fun initial(name: String, language: AppLanguage): String {
        val first = name.characterPrefix(1)
        readInNames[first]?.let { return it }
        val chinese = first.isNotEmpty() && Character.UnicodeScript.of(first.codePointAt(0)) == Character.UnicodeScript.HAN
        if (!chinese) return fold(first).uppercase(language.locale)
        return pinyinStarts.lastOrNull { (_, start) -> pinyin.compare(start, first) <= 0 }?.first ?: "A"
    }

    /**
     * Carriers by initial, in the reader's alphabet; names starting with a digit come last under "#". Chinese names stand
     * among the Latin ones, each under the letter its pinyin starts with.
     */
    fun letterSections(catalog: CarrierCatalog, language: AppLanguage): List<LetterSection> =
        letterSections(Index(catalog, language))

    /** [letterSections] in the order an [Index] has already sorted. */
    fun letterSections(index: Index): List<LetterSection> {
        // `compare(options: [.caseInsensitive, .diacriticInsensitive, .numeric], locale:)`, the index's order.
        val sections = mutableMapOf<String, MutableList<CarrierId>>()
        val other = mutableListOf<CarrierId>()
        for (position in index.alphabetical) {
            val carrier = index.carrier(position)
            val letter = initial(index.displayName(position), index.language)
            if (letter.characterCount == 1 && letter.isLetterCharacter) sections.getOrPut(letter) { mutableListOf() } += carrier else other += carrier
        }
        val letters = sections.toSortedMap(LocalizedComparison.Plain.comparator(index.language.locale))
            .map { (letter, carriers) -> LetterSection(letter, carriers) }
        return if (other.isEmpty()) letters else letters + LetterSection("#", other)
    }

    /**
     * A carrier's countries: its first two countries, with how many more. Networks across many
     * countries (Amazon) show none; the line would not tell them apart.
     */
    fun countryLine(countries: List<String>, name: (String) -> String): String {
        if (countries.isEmpty() || countries.size > 5) return ""
        val names = countries.take(2).joinToString(" · ") { name(it) }
        return if (countries.size > 2) "$names +${countries.size - 2}" else names
    }

    /** The query as CarrierPickerView reads it (`trimmedQuery`): the picker searches while it isn't empty. */
    fun trimmedQuery(query: String): String = query.trimmingWhitespacesAndNewlines()

    /**
     * The UTF-16 range of `name` that a result's `highlight`, in characters, covers (`highlighted(_:_:)`): none without
     * one, or for one that runs past the name.
     */
    fun highlightedRange(name: String, highlight: IntRange?): IntRange? {
        val characters = name.characters()
        if (highlight == null || highlight.isEmpty() || highlight.first < 0 || highlight.last >= characters.size) return null
        val start = characters.subList(0, highlight.first).sumOf { it.length }
        return start until start + characters.subList(highlight.first, highlight.last + 1).sumOf { it.length }
    }

    /**
     * The line under a carrier's name in the picker (`row(_:highlight:alias:)`): the other name it was found by, or
     * its Latin name where the name above is in the reader's own writing, then its countries in the reader's language
     * ([countryLine]).
     */
    fun subtitle(definition: CarrierDefinition, alias: String?, localizer: Localizer): String =
        alias?.let { localizer.text("picker.alias", mapOf("name" to it)) }
            ?: listOf(
                definition.latinName.orEmpty(),
                countryLine(definition.countries ?: emptyList()) { TrackingLocation.countryName(it, localizer.language) },
            ).filter { it.isNotEmpty() }.joinToString(" · ")

    /** What a carrier's row reads after its name (its `accessibilityValue`): its subtitle, then its tag. */
    fun accessibilityValue(subtitle: String, tag: String?): String =
        listOf(subtitle, tag.orEmpty()).filter { it.isNotEmpty() }.joinToString(", ")

    /**
     * The carriers a number fits, the reader's country's first: those based there, then those that also serve it, as
     * recognition ranks a country hint (`countryMatch`). Otherwise detection's order stands.
     */
    fun inReaderCountryFirst(carriers: List<CarrierId>, country: String?, catalog: CarrierCatalog): List<CarrierId> {
        if (country == null) return carriers
        // `sortedBy` is stable: detection's order stands within a rank.
        return carriers.sortedBy { carrier ->
            val countries = catalog.info(carrier).countries.orEmpty()
            when {
                countries.firstOrNull() == country -> 0
                country in countries -> 1
                else -> 2
            }
        }
    }

    /** The carriers of someone's latest parcels, newest first, each once. */
    fun usedCarriers(parcels: List<Parcel>, catalog: CarrierCatalog, limit: Int = 3): List<CarrierId> {
        val used = mutableListOf<CarrierId>()
        for (parcel in parcels.sortedWith { left, right -> right.createdAt.compareTo(left.createdAt) }) {
            if (used.size >= limit) break
            if (catalog.info(parcel.carrier).selectable && parcel.carrier !in used) used += parcel.carrier
        }
        return used
    }
}
