package com.plhery.peekdeliverytracker.core

import java.util.Locale

/**
 * The little words, spaces and full stops a language writes otherwise beside some values, by the rules of the web
 * (`filled` in src/lib/messages.ts; `firstOfMonth`, `sentences`, `ended` and `nameList` in src/lib/format.ts) and of the
 * iPhone (LittleWords.swift). The app's texts and its notifications are filled here.
 */
object LittleWords {
    /**
     * A little word: `word` stands before a value, up to the value, and its group is the part that stays; a value that
     * starts as `before` says asks for the other form, `written` after the group.
     */
    private class Rule(private val word: String, before: String, private val written: String) {
        val before = Regex(before, RegexOption.IGNORE_CASE)

        fun suited(message: String, placeholder: String): String =
            Regex(word + Regex.escape(placeholder)).replace(message) { "${it.groupValues[1]}$written$placeholder" }
    }

    /** What Portugal says before a weekday's "na" or "no": "Chega na seg 4 jan", but "Chega seg 4 jan – qua 6 jan". */
    private const val PORTUGUESE_DAY =
        "(?<!\\p{L})(distribuição|levantamento|[cC]hega|[eE]ntregue|abre|[eE]ncomendado|[aA]dicionado|prevista|provável) "

    /**
     * The names Portugal says with an article, by the article: "À espera da DHL", "seguimento dos CTT", "pedido no
     * AliExpress". A name covers the longer ones it starts ("DHL Express"), but no list ("DHL e UPS"). A name whose gender
     * nobody can be sure of is not here and keeps the bare word: "de iMile". Brazil writes no article at all.
     */
    private val portugueseNames: List<Rule> = listOf(
        "a" to "4PX|Amazon(?! order)|Asendia|Azul Cargo Express|BRT|bpost|Cainiao|Celeritas|China Post|Chronopost|Correos(?! de| Panamá)|CTT Express|Delnext|Deutsche Post|DHL|DPD|Ecoscooting|Envialia|Evri|FedEx|GLS|Hermes|InPost|J&T|Jadlog|JD Logistics|Landmark Global|La Poste|Loggi|Mondial Relay|MRW|NACEX|Paack|Packeta|PostNL|PostNord|Poste Italiane|Rangel|Royal Mail|Santos e Vale|Sending|SEUR|SF Express|Shein|SkyPostal|SPX|Swiss Post|Temu(?! order)|TIPSA|TNT|Torrestir|Total Express|UPS|USPS|Vasp Expresso|Vinted|Yanwen|YTO|YunExpress|Zeleris|ZTO",
        "o" to "AliExpress|eBay",
        "os" to "Correios|CTT(?! Express)",
    ).flatMap { (article, names) ->
        // Beside its verb a plural name stays bare, as the text's verb is singular: "O que diz a DHL", "O que diz CTT".
        val besideVerb = if (article == "os") "" else "|só|diz|que|postal,|agora,"
        listOf(
            "([dD])e " to "$article ", "()em " to "n$article ", "([pP])or " to "el$article ",
            "()a " to if (article == "a") "à " else "a$article ",
            "([cC]om|para|ou|[cC]ontacta|contactar|consultar|[uU]sar|Desligar|Escolheste$besideVerb) " to " $article ",
        ).map { (word, written) ->
            Rule(
                "(?<!\\p{L})$word(?=\\{\\{(?:carriers?|picked|shop|platform)\\}\\})",
                before = "^(?:$names)(?= |$)(?!.*(?:,| e| ou) )",
                written = written,
            )
        }
    }

    private val portuguese = listOf(Rule("(?<!\\p{L})([àa]|da)s ", before = "^0?1:", written = " "))

    /**
     * French drops the e of "de" and "que" before a vowel: "En attente d’Amazon", "qu’UPS"; a y before a vowel is a
     * consonant ("de Yodel"), and an h is left alone, as most names keep it aspirated. Italian writes "ad" before an a
     * ("Annunciato ad Amazon"), and Ukrainian "об" before eleven ("об 11:05"). One o'clock is singular: "a la 1:10",
     * "à 1:10", and Italian's "all’1:10", which keeps "alle 01:10". A calendar day takes its article, and "hier" or
     * "mañana" none: "depuis le lun 21 déc", "para el lun 21 dic", "Saiu para distribuição na seg 4 jan". Portugal says a
     * carrier's or a shop's name with its article: [portugueseNames].
     */
    private val rules: Map<String, List<Rule>> = mapOf(
        "fr" to listOf(
            Rule("(?<!\\p{L})([dD]|[qQ]u)e ", before = "^(?:[aeiouàâäéèêëîïôöùûüœæ]|y(?![aeiouàâäéèêëîïôöùûü]))", written = "’"),
            Rule("(?<!\\p{L})([dD]epuis|[pP]our) ", before = "^(?:lun|mar|mer|jeu|ven|sam|dim) [0-9]", written = " le "),
        ),
        "it" to listOf(
            Rule("(?<![\\p{L}’])([aA]) ", before = "^[aàáâäå]", written = "d "),
            Rule("(?<!\\p{L})((?:al|dal|del)?l)e ", before = "^1:", written = "’"),
        ),
        "es" to listOf(
            Rule("(?<!\\p{L})(la)s ", before = "^0?1:", written = " "),
            Rule("(?<!\\p{L})([pP]ara) ", before = "^(?:lun|mar|mié|jue|vie|sáb|dom) [0-9]", written = " el "),
        ),
        "pt" to portuguese + listOf(
            Rule(PORTUGUESE_DAY, before = "^(?:seg|ter|qua|qui|sex)\\p{L}* [0-9](?!.* – )", written = " na "),
            Rule(PORTUGUESE_DAY, before = "^(?:sáb|dom)\\p{L}* [0-9](?!.* – )", written = " no "),
        ) + portugueseNames,
        "pt-br" to portuguese,
        "uk" to listOf(Rule("(?<!\\p{L})([оО]) ", before = "^11(?![0-9])", written = "б ")),
    )

    /**
     * A message with its values written in, its little words suited to them. A value with a full stop of its own ends the
     * sentence with it: "a la 1:10 p. m.", not "p. m..". All in one pass, so that braces in a value stay as they are
     * written: a reader may name a parcel "Gift {{carrier}}".
     */
    fun filled(message: String, values: Map<String, String>, languageCode: String): String {
        if (values.isEmpty() || "{{" !in message) return message
        return slot.replace(suited(message, values, languageCode)) {
            val value = values[it.groupValues[1]]
            if (value == null) it.value else if (value.endsWith(".")) value else value + it.groupValues[2]
        }
    }

    /** What a message says before and after one value, suited to it, for a value drawn in a type of its own. */
    fun around(message: String, name: String, value: String, languageCode: String): Pair<String, String> {
        val suited = suited(message, mapOf(name to value), languageCode)
        return suited.substringBefore("{{$name}}") to suited.substringAfter("{{$name}}", "")
    }

    /** A message ready for its values: the little words and spaces beside them suited to what they say. */
    private fun suited(message: String, values: Map<String, String>, languageCode: String): String {
        var result = message
        for (rule in rules[languageCode].orEmpty()) {
            for ((name, value) in values) {
                if (rule.before.containsMatchIn(value)) result = rule.suited(result, "{{$name}}")
            }
        }
        return if (languageCode == "zh") chineseSpaces(result, values) else result
    }

    /**
     * Chinese sets a space between its characters and Latin letters or digits, and none between two characters, whatever
     * the value: "预计今天 07:00 送达", "预计明天送达", "由 DHL 派送", "由顺丰派送".
     */
    private fun chineseSpaces(message: String, values: Map<String, String>): String =
        values.entries.fold(message) { before, (name, value) ->
            val placeholder = "{{$name}}"
            val pattern = Regex.escape(placeholder)
            var result = before
            if (startsChinese.containsMatchIn(value)) {
                result = Regex("(?<=\\p{script=Han}) $pattern").replace(result) { placeholder }
            }
            if (endsChinese.containsMatchIn(value)) {
                result = Regex("$pattern (?=\\p{script=Han})").replace(result) { placeholder }
            } else if (endsLatin.containsMatchIn(value)) {
                result = Regex("$pattern(?=\\p{script=Han})").replace(result) { "$placeholder " }
            }
            result
        }

    /**
     * A day and its month as the phone writes them ("1 janvier 2027"), with the first of the month as the language says
     * it, where a bare "1" reads as a mistake: "1er janvier", "1º de janeiro".
     */
    fun firstOfMonth(written: String, languageCode: String): String {
        val first = when (languageCode) {
            "fr" -> "1er"
            "pt-br" -> "1º"
            else -> return written
        }
        return firstDay.replaceFirst(written, first)
    }

    /** Sentences one after another. Chinese sets no space after its own full stop or question mark. */
    fun sentences(vararg parts: String?): String =
        parts.filterNot { it.isNullOrEmpty() }.joinToString(" ").replace(chineseEnd, "")

    /** A line as a sentence, with the full stop of its language unless it ends one already. */
    fun ended(line: String, languageCode: String): String =
        if (line.isNotEmpty() && line.last() in ".!?…。！？") line else line + if (languageCode == "zh") "。" else "."

    /** Names as a list in the reader's language: "DHL, UPS and DPD". Chinese sets its "and" off from Latin names. */
    fun nameList(names: List<String>, locale: Locale): String {
        val list = Icu.lists.join(names, locale)
        if (names.size < 2 || !list.endsWith("和${names.last()}")) return list
        val before = if (endsLatin.containsMatchIn(names[names.size - 2])) " " else ""
        val after = if (startsLatin.containsMatchIn(names.last())) " " else ""
        return "${list.dropLast(names.last().length + 1)}${before}和$after${names.last()}"
    }

    /** A placeholder, with the full stop after it, which a value that has its own takes the place of. */
    private val slot = Regex("\\{\\{(\\w+)\\}\\}(\\.?)")
    private val startsChinese = Regex("^\\p{script=Han}")
    private val endsChinese = Regex("\\p{script=Han}\\z")
    private val startsLatin = Regex("^[\\p{script=Latin}0-9]")
    private val endsLatin = Regex("[\\p{script=Latin}0-9]\\z")
    private val chineseEnd = Regex("(?<=[。？！]) ")
    private val firstDay = Regex("(?<![0-9])1(?= \\p{L})")
}
