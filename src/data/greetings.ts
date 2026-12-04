// Source: /Users/zurdanford/codex-week-2026-11-27/reference/gyros-hello.json. Checked at: 2026-11-29T21:52:35+0200. Used: 190. Skipped: 7.
export interface GreetingLanguage {
  code: string;
  name_en: string;
  name_el: string;
}

export interface GreetingText {
  lang: string;
  native: string;
  latin: string;
  greek: string;
}

export interface CountryGreeting {
  languages: readonly [GreetingLanguage, ...GreetingLanguage[]];
  hello: readonly [GreetingText, ...GreetingText[]];
}

type GreetingEntry = readonly [iso2: string, greeting: CountryGreeting];
export type GreetingMap = Readonly<Partial<Record<string, CountryGreeting>>>;

// Keep the rows available for checking duplicate ISO codes before indexing.
export const GREETING_ENTRIES: readonly GreetingEntry[] = [
  ["ad", {
    languages: [{"code": "ca", "name_en": "Catalan", "name_el": "Καταλανικά"}],
    hello: [{"lang": "ca", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["ae", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["af", {
    languages: [{"code": "ps", "name_en": "Pashto", "name_el": "Παστούν"}, {"code": "fa", "name_en": "Dari", "name_el": "Νταρί"}],
    hello: [{"lang": "ps", "native": "سلام", "latin": "Salam", "greek": "Σαλάμ"}, {"lang": "fa", "native": "سلام", "latin": "Salam", "greek": "Σαλάμ"}],
  }],
  ["ag", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["al", {
    languages: [{"code": "sq", "name_en": "Albanian", "name_el": "Αλβανικά"}],
    hello: [{"lang": "sq", "native": "Përshëndetje", "latin": "Përshëndetje", "greek": "Περσεντέτιε"}],
  }],
  ["am", {
    languages: [{"code": "hy", "name_en": "Armenian", "name_el": "Αρμενικά"}],
    hello: [{"lang": "hy", "native": "Բարև", "latin": "Barev", "greek": "Μπαρέβ"}],
  }],
  ["ao", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["ar", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["at", {
    languages: [{"code": "de", "name_en": "German", "name_el": "Γερμανικά"}],
    hello: [{"lang": "de", "native": "Hallo", "latin": "Hallo", "greek": "Χάλο"}],
  }],
  ["au", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["az", {
    languages: [{"code": "az", "name_en": "Azerbaijani", "name_el": "Αζερικά"}],
    hello: [{"lang": "az", "native": "Salam", "latin": "Salam", "greek": "Σαλάμ"}],
  }],
  ["ba", {
    languages: [{"code": "bs", "name_en": "Bosnian", "name_el": "Βοσνιακά"}, {"code": "sr", "name_en": "Serbian", "name_el": "Σερβικά"}, {"code": "hr", "name_en": "Croatian", "name_el": "Κροατικά"}],
    hello: [{"lang": "bs", "native": "Zdravo", "latin": "Zdravo", "greek": "Ζδράβο"}, {"lang": "sr", "native": "Zdravo", "latin": "Zdravo", "greek": "Ζδράβο"}],
  }],
  ["bb", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["be", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "nl", "name_en": "Dutch", "name_el": "Ολλανδικά"}, {"code": "de", "name_en": "German", "name_el": "Γερμανικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "nl", "native": "Hallo", "latin": "Hallo", "greek": "Χαλό"}],
  }],
  ["bf", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "mos", "name_en": "Mooré", "name_el": "Μόρε"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["bg", {
    languages: [{"code": "bg", "name_en": "Bulgarian", "name_el": "Βουλγαρικά"}],
    hello: [{"lang": "bg", "native": "Здравей", "latin": "Zdravey", "greek": "Ζδραβέι"}],
  }],
  ["bh", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["bi", {
    languages: [{"code": "rn", "name_en": "Kirundi", "name_el": "Κιρούντι"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "rn", "native": "Amahoro", "latin": "Amahoro", "greek": "Αμαχόρο"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["bj", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["bn", {
    languages: [{"code": "ms", "name_en": "Malay", "name_el": "Μαλαισιανά"}],
    hello: [{"lang": "ms", "native": "Helo", "latin": "Helo", "greek": "Χέλο"}],
  }],
  ["bo", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}, {"code": "qu", "name_en": "Quechua", "name_el": "Κέτσουα"}, {"code": "ay", "name_en": "Aymara", "name_el": "Αϊμάρα"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}, {"lang": "qu", "native": "Allillanchu", "latin": "Allillanchu", "greek": "Αλιλιάντσου"}],
  }],
  ["br", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["bs", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["bt", {
    languages: [{"code": "dz", "name_en": "Dzongkha", "name_el": "Ντζόνγκα"}],
    hello: [{"lang": "dz", "native": "སྐུ་གཟུགས་བཟང་པོ་ལགས", "latin": "Kuzu zangpo la", "greek": "Κούζου ζάνγκπο λα"}],
  }],
  ["bw", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "tn", "name_en": "Tswana", "name_el": "Τσουάνα"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "tn", "native": "Dumela", "latin": "Dumela", "greek": "Ντουμέλα"}],
  }],
  ["by", {
    languages: [{"code": "be", "name_en": "Belarusian", "name_el": "Λευκορωσικά"}, {"code": "ru", "name_en": "Russian", "name_el": "Ρωσικά"}],
    hello: [{"lang": "be", "native": "Прывітанне", "latin": "Pryvitanne", "greek": "Πριβιτάνιε"}, {"lang": "ru", "native": "Привет", "latin": "Privet", "greek": "Πριβέτ"}],
  }],
  ["bz", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ca", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["cd", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ln", "name_en": "Lingala", "name_el": "Λινγκάλα"}, {"code": "sw", "name_en": "Swahili", "name_el": "Σουαχίλι"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "ln", "native": "Mbote", "latin": "Mbote", "greek": "Μπότε"}],
  }],
  ["cf", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "sg", "name_en": "Sango", "name_el": "Σάνγκο"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["cg", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ln", "name_en": "Lingala", "name_el": "Λινγκάλα"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "ln", "native": "Mbote", "latin": "Mbote", "greek": "Μπότε"}],
  }],
  ["ch", {
    languages: [{"code": "de", "name_en": "German", "name_el": "Γερμανικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "it", "name_en": "Italian", "name_el": "Ιταλικά"}],
    hello: [{"lang": "de", "native": "Hallo", "latin": "Hallo", "greek": "Χάλο"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["ci", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["cl", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["cm", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["cn", {
    languages: [{"code": "zh", "name_en": "Chinese (Mandarin)", "name_el": "Κινεζικά (Μανδαρινικά)"}],
    hello: [{"lang": "zh", "native": "你好", "latin": "Nǐ hǎo", "greek": "Νι χάο"}],
  }],
  ["co", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["cr", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["cu", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["cv", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}, {"code": "kea", "name_en": "Cape Verdean Creole", "name_el": "Κρεολικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["cy", {
    languages: [{"code": "el", "name_en": "Greek", "name_el": "Ελληνικά"}, {"code": "tr", "name_en": "Turkish", "name_el": "Τουρκικά"}],
    hello: [{"lang": "el", "native": "Γεια σου", "latin": "Geia sou", "greek": "Γεια σου"}, {"lang": "tr", "native": "Merhaba", "latin": "Merhaba", "greek": "Μέρχαμπα"}],
  }],
  ["cz", {
    languages: [{"code": "cs", "name_en": "Czech", "name_el": "Τσεχικά"}],
    hello: [{"lang": "cs", "native": "Ahoj", "latin": "Ahoj", "greek": "Άχοϊ"}],
  }],
  ["de", {
    languages: [{"code": "de", "name_en": "German", "name_el": "Γερμανικά"}],
    hello: [{"lang": "de", "native": "Hallo", "latin": "Hallo", "greek": "Χάλο"}],
  }],
  ["dj", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "so", "name_en": "Somali", "name_el": "Σομαλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["dk", {
    languages: [{"code": "da", "name_en": "Danish", "name_el": "Δανικά"}],
    hello: [{"lang": "da", "native": "Hej", "latin": "Hej", "greek": "Χάι"}],
  }],
  ["dm", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["do", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["dz", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "ber", "name_en": "Tamazight (Berber)", "name_el": "Ταμαζίγκτ (Βερβερικά)"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}, {"lang": "ber", "native": "Azul", "latin": "Azul", "greek": "Αζούλ"}],
  }],
  ["ec", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}, {"code": "qu", "name_en": "Quechua", "name_el": "Κέτσουα"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["ee", {
    languages: [{"code": "et", "name_en": "Estonian", "name_el": "Εσθονικά"}],
    hello: [{"lang": "et", "native": "Tere", "latin": "Tere", "greek": "Τέρε"}],
  }],
  ["eg", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["er", {
    languages: [{"code": "ti", "name_en": "Tigrinya", "name_el": "Τιγκρίνια"}, {"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "ti", "native": "ሰላም", "latin": "Selam", "greek": "Σελάμ"}, {"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["es", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["et", {
    languages: [{"code": "am", "name_en": "Amharic", "name_el": "Αμχαρικά"}, {"code": "om", "name_en": "Oromo", "name_el": "Ορόμο"}],
    hello: [{"lang": "am", "native": "ሰላም", "latin": "Selam", "greek": "Σελάμ"}],
  }],
  ["fi", {
    languages: [{"code": "fi", "name_en": "Finnish", "name_el": "Φινλανδικά"}, {"code": "sv", "name_en": "Swedish", "name_el": "Σουηδικά"}],
    hello: [{"lang": "fi", "native": "Hei", "latin": "Hei", "greek": "Χέι"}, {"lang": "sv", "native": "Hej", "latin": "Hej", "greek": "Χέι"}],
  }],
  ["fj", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "fj", "name_en": "Fijian", "name_el": "Φιτζιανά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "fj", "native": "Bula", "latin": "Bula", "greek": "Μπούλα"}],
  }],
  ["fm", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["fr", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["ga", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["gb", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["gd", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ge", {
    languages: [{"code": "ka", "name_en": "Georgian", "name_el": "Γεωργιανά"}],
    hello: [{"lang": "ka", "native": "გამარჯობა", "latin": "Gamarjoba", "greek": "Γκαμαρτζόμπα"}],
  }],
  ["gh", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["gm", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["gn", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["gq", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["gr", {
    languages: [{"code": "el", "name_en": "Greek", "name_el": "Ελληνικά"}],
    hello: [{"lang": "el", "native": "Γεια σου", "latin": "Geia sou", "greek": "Γεια σου"}],
  }],
  ["gt", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}, {"code": "myn", "name_en": "Mayan languages", "name_el": "Γλώσσες των Μάγια"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["gw", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}, {"code": "pov", "name_en": "Guinea-Bissau Creole", "name_el": "Κρεολικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["gy", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["hn", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["hr", {
    languages: [{"code": "hr", "name_en": "Croatian", "name_el": "Κροατικά"}],
    hello: [{"lang": "hr", "native": "Bok", "latin": "Bok", "greek": "Μποκ"}],
  }],
  ["ht", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ht", "name_en": "Haitian Creole", "name_el": "Αϊτινή Κρεολή"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "ht", "native": "Bonjou", "latin": "Bonjou", "greek": "Μπονζού"}],
  }],
  ["hu", {
    languages: [{"code": "hu", "name_en": "Hungarian", "name_el": "Ουγγρικά"}],
    hello: [{"lang": "hu", "native": "Szia", "latin": "Szia", "greek": "Σία"}],
  }],
  ["id", {
    languages: [{"code": "id", "name_en": "Indonesian", "name_el": "Ινδονησιακά"}],
    hello: [{"lang": "id", "native": "Halo", "latin": "Halo", "greek": "Χάλο"}],
  }],
  ["ie", {
    languages: [{"code": "ga", "name_en": "Irish", "name_el": "Ιρλανδικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "ga", "native": "Dia duit", "latin": "Dia duit", "greek": "Ντία γκουίτ"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["il", {
    languages: [{"code": "he", "name_en": "Hebrew", "name_el": "Εβραϊκά"}, {"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "he", "native": "שלום", "latin": "Shalom", "greek": "Σαλόμ"}, {"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["in", {
    languages: [{"code": "hi", "name_en": "Hindi", "name_el": "Χίντι"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "hi", "native": "नमस्ते", "latin": "Namaste", "greek": "Ναμάστε"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["iq", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "ku", "name_en": "Kurdish", "name_el": "Κουρδικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["ir", {
    languages: [{"code": "fa", "name_en": "Persian", "name_el": "Περσικά"}],
    hello: [{"lang": "fa", "native": "سلام", "latin": "Salam", "greek": "Σαλάμ"}],
  }],
  ["is", {
    languages: [{"code": "is", "name_en": "Icelandic", "name_el": "Ισλανδικά"}],
    hello: [{"lang": "is", "native": "Halló", "latin": "Halló", "greek": "Χάλοου"}],
  }],
  ["it", {
    languages: [{"code": "it", "name_en": "Italian", "name_el": "Ιταλικά"}],
    hello: [{"lang": "it", "native": "Ciao", "latin": "Ciao", "greek": "Τσάο"}],
  }],
  ["jm", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["jo", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["jp", {
    languages: [{"code": "ja", "name_en": "Japanese", "name_el": "Ιαπωνικά"}],
    hello: [{"lang": "ja", "native": "こんにちは", "latin": "Konnichiwa", "greek": "Κονίτσιουα"}],
  }],
  ["ke", {
    languages: [{"code": "sw", "name_en": "Swahili", "name_el": "Σουαχίλι"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "sw", "native": "Jambo", "latin": "Jambo", "greek": "Τζάμπο"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["kg", {
    languages: [{"code": "ky", "name_en": "Kyrgyz", "name_el": "Κιργιζικά"}, {"code": "ru", "name_en": "Russian", "name_el": "Ρωσικά"}],
    hello: [{"lang": "ky", "native": "Салам", "latin": "Salam", "greek": "Σαλάμ"}, {"lang": "ru", "native": "Привет", "latin": "Privet", "greek": "Πριβέτ"}],
  }],
  ["kh", {
    languages: [{"code": "km", "name_en": "Khmer", "name_el": "Χμερ"}],
    hello: [{"lang": "km", "native": "សួស្តី", "latin": "Suostei", "greek": "Σουοστέι"}],
  }],
  ["ki", {
    languages: [{"code": "gil", "name_en": "Gilbertese", "name_el": "Κιριμπατιανά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "gil", "native": "Mauri", "latin": "Mauri", "greek": "Μάουρι"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["kn", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["kp", {
    languages: [{"code": "ko", "name_en": "Korean", "name_el": "Κορεατικά"}],
    hello: [{"lang": "ko", "native": "안녕하세요", "latin": "Annyeonghaseyo", "greek": "Ανιονχασέγιο"}],
  }],
  ["kr", {
    languages: [{"code": "ko", "name_en": "Korean", "name_el": "Κορεατικά"}],
    hello: [{"lang": "ko", "native": "안녕하세요", "latin": "Annyeonghaseyo", "greek": "Ανιονχασέγιο"}],
  }],
  ["kw", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["kz", {
    languages: [{"code": "kk", "name_en": "Kazakh", "name_el": "Καζακικά"}, {"code": "ru", "name_en": "Russian", "name_el": "Ρωσικά"}],
    hello: [{"lang": "kk", "native": "Сәлем", "latin": "Sälem", "greek": "Σαλέμ"}, {"lang": "ru", "native": "Привет", "latin": "Privet", "greek": "Πριβέτ"}],
  }],
  ["la", {
    languages: [{"code": "lo", "name_en": "Lao", "name_el": "Λαοτινά"}],
    hello: [{"lang": "lo", "native": "ສະບາຍດີ", "latin": "Sabaidi", "greek": "Σαμπαϊντί"}],
  }],
  ["lb", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["lc", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["li", {
    languages: [{"code": "de", "name_en": "German", "name_el": "Γερμανικά"}],
    hello: [{"lang": "de", "native": "Hallo", "latin": "Hallo", "greek": "Χάλο"}],
  }],
  ["lk", {
    languages: [{"code": "si", "name_en": "Sinhala", "name_el": "Σινχαλικά"}, {"code": "ta", "name_en": "Tamil", "name_el": "Ταμίλ"}],
    hello: [{"lang": "si", "native": "ආයුබෝවන්", "latin": "Ayubowan", "greek": "Αγιουμπόουαν"}, {"lang": "ta", "native": "வணக்கம்", "latin": "Vanakkam", "greek": "Βανάκκαμ"}],
  }],
  ["lr", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ls", {
    languages: [{"code": "st", "name_en": "Sesotho", "name_el": "Σεσότο"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "st", "native": "Lumela", "latin": "Lumela", "greek": "Λουμέλα"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["lt", {
    languages: [{"code": "lt", "name_en": "Lithuanian", "name_el": "Λιθουανικά"}],
    hello: [{"lang": "lt", "native": "Labas", "latin": "Labas", "greek": "Λάμπας"}],
  }],
  ["lu", {
    languages: [{"code": "lb", "name_en": "Luxembourgish", "name_el": "Λουξεμβουργιανά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "de", "name_en": "German", "name_el": "Γερμανικά"}],
    hello: [{"lang": "lb", "native": "Moien", "latin": "Moien", "greek": "Μόιεν"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["lv", {
    languages: [{"code": "lv", "name_en": "Latvian", "name_el": "Λετονικά"}],
    hello: [{"lang": "lv", "native": "Sveiki", "latin": "Sveiki", "greek": "Σβέικι"}],
  }],
  ["ly", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["ma", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "zgh", "name_en": "Tamazight (Berber)", "name_el": "Ταμαζίγκτ (Βερβερικά)"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}, {"lang": "zgh", "native": "ⴰⵣⵓⵍ", "latin": "Azul", "greek": "Αζούλ"}],
  }],
  ["mc", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["md", {
    languages: [{"code": "ro", "name_en": "Romanian", "name_el": "Ρουμανικά"}],
    hello: [{"lang": "ro", "native": "Bună", "latin": "Bună", "greek": "Μπούνα"}],
  }],
  ["me", {
    languages: [{"code": "cnr", "name_en": "Montenegrin", "name_el": "Μαυροβουνιακά"}],
    hello: [{"lang": "cnr", "native": "Zdravo", "latin": "Zdravo", "greek": "Ζδράβο"}],
  }],
  ["mg", {
    languages: [{"code": "mg", "name_en": "Malagasy", "name_el": "Μαλγασικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "mg", "native": "Manao ahoana", "latin": "Manao ahoana", "greek": "Μανάου αχόανα"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["mh", {
    languages: [{"code": "mh", "name_en": "Marshallese", "name_el": "Μαρσαλέζικα"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "mh", "native": "Iakwe", "latin": "Iakwe", "greek": "Γιάκουε"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["mk", {
    languages: [{"code": "mk", "name_en": "Macedonian", "name_el": "Σλαβομακεδονικά"}, {"code": "sq", "name_en": "Albanian", "name_el": "Αλβανικά"}],
    hello: [{"lang": "mk", "native": "Здраво", "latin": "Zdravo", "greek": "Ζδράβο"}, {"lang": "sq", "native": "Përshëndetje", "latin": "Përshëndetje", "greek": "Περσεντέτιε"}],
  }],
  ["ml", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "bm", "name_en": "Bambara", "name_el": "Μπαμπάρα"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "bm", "native": "I ni ce", "latin": "I ni ce", "greek": "Ι νι τσε"}],
  }],
  ["mm", {
    languages: [{"code": "my", "name_en": "Burmese", "name_el": "Βιρμανικά"}],
    hello: [{"lang": "my", "native": "မင်္ဂလာပါ", "latin": "Mingalaba", "greek": "Μινγκαλαμπά"}],
  }],
  ["mn", {
    languages: [{"code": "mn", "name_en": "Mongolian", "name_el": "Μογγολικά"}],
    hello: [{"lang": "mn", "native": "Сайн байна уу", "latin": "Sain baina uu", "greek": "Σάιν μπάιν ου"}],
  }],
  ["mr", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["mu", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "mfe", "name_en": "Mauritian Creole", "name_el": "Κρεολικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["mw", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "ny", "name_en": "Chichewa", "name_el": "Τσιτσέουα"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "ny", "native": "Moni", "latin": "Moni", "greek": "Μόνι"}],
  }],
  ["mx", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["my", {
    languages: [{"code": "ms", "name_en": "Malay", "name_el": "Μαλαισιανά"}],
    hello: [{"lang": "ms", "native": "Hai", "latin": "Hai", "greek": "Χάι"}],
  }],
  ["mz", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["na", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ne", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ha", "name_en": "Hausa", "name_el": "Χάουσα"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "ha", "native": "Sannu", "latin": "Sannu", "greek": "Σάννου"}],
  }],
  ["ng", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "ha", "name_en": "Hausa", "name_el": "Χάουσα"}, {"code": "yo", "name_en": "Yoruba", "name_el": "Γιορούμπα"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "ha", "native": "Sannu", "latin": "Sannu", "greek": "Σάννου"}],
  }],
  ["ni", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["nl", {
    languages: [{"code": "nl", "name_en": "Dutch", "name_el": "Ολλανδικά"}],
    hello: [{"lang": "nl", "native": "Hallo", "latin": "Hallo", "greek": "Χαλό"}],
  }],
  ["no", {
    languages: [{"code": "no", "name_en": "Norwegian", "name_el": "Νορβηγικά"}],
    hello: [{"lang": "no", "native": "Hei", "latin": "Hei", "greek": "Χάι"}],
  }],
  ["np", {
    languages: [{"code": "ne", "name_en": "Nepali", "name_el": "Νεπαλικά"}],
    hello: [{"lang": "ne", "native": "नमस्ते", "latin": "Namaste", "greek": "Ναμάστε"}],
  }],
  ["nz", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "mi", "name_en": "Maori", "name_el": "Μαορί"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "mi", "native": "Kia ora", "latin": "Kia ora", "greek": "Κία όρα"}],
  }],
  ["om", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["pa", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["pe", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}, {"code": "qu", "name_en": "Quechua", "name_el": "Κέτσουα"}, {"code": "ay", "name_en": "Aymara", "name_el": "Αϊμάρα"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}, {"lang": "qu", "native": "Allillanchu", "latin": "Allillanchu", "greek": "Αλιλιάντσου"}],
  }],
  ["pg", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "tpi", "name_en": "Tok Pisin", "name_el": "Τοκ Πισίν"}, {"code": "ho", "name_en": "Hiri Motu", "name_el": "Χίρι Μότου"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "tpi", "native": "Halo", "latin": "Halo", "greek": "Χάλο"}],
  }],
  ["ph", {
    languages: [{"code": "tl", "name_en": "Tagalog", "name_el": "Φιλιππινέζικα"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "tl", "native": "Kumusta", "latin": "Kumusta", "greek": "Κουμούστα"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["pk", {
    languages: [{"code": "ur", "name_en": "Urdu", "name_el": "Ούρντου"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "ur", "native": "السلام علیکم", "latin": "Assalam-o-Alaikum", "greek": "Ασσαλάμ ουαλάικουμ"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["pl", {
    languages: [{"code": "pl", "name_en": "Polish", "name_el": "Πολωνικά"}],
    hello: [{"lang": "pl", "native": "Cześć", "latin": "Cześć", "greek": "Τσεστς"}],
  }],
  ["ps", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["pt", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["pw", {
    languages: [{"code": "pau", "name_en": "Palauan", "name_el": "Παλαουανά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "pau", "native": "Alii", "latin": "Alii", "greek": "Αλί"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["py", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}, {"code": "gn", "name_en": "Guarani", "name_el": "Γκουαρανί"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["qa", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["ro", {
    languages: [{"code": "ro", "name_en": "Romanian", "name_el": "Ρουμανικά"}],
    hello: [{"lang": "ro", "native": "Bună", "latin": "Bună", "greek": "Μπούνα"}],
  }],
  ["rs", {
    languages: [{"code": "sr", "name_en": "Serbian", "name_el": "Σερβικά"}],
    hello: [{"lang": "sr", "native": "Здраво", "latin": "Zdravo", "greek": "Ζδράβο"}],
  }],
  ["ru", {
    languages: [{"code": "ru", "name_en": "Russian", "name_el": "Ρωσικά"}],
    hello: [{"lang": "ru", "native": "Привет", "latin": "Privet", "greek": "Πριβέτ"}],
  }],
  ["rw", {
    languages: [{"code": "rw", "name_en": "Kinyarwanda", "name_el": "Κινιαρουάντα"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "rw", "native": "Muraho", "latin": "Muraho", "greek": "Μουράχο"}, {"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["sa", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["sb", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["sc", {
    languages: [{"code": "crs", "name_en": "Seychellois Creole", "name_el": "Κρεολικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "crs", "native": "Bonzour", "latin": "Bonzour", "greek": "Μπονζούρ"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["sd", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["se", {
    languages: [{"code": "sv", "name_en": "Swedish", "name_el": "Σουηδικά"}],
    hello: [{"lang": "sv", "native": "Hej", "latin": "Hej", "greek": "Χέι"}],
  }],
  ["sg", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "ms", "name_en": "Malay", "name_el": "Μαλαισιανά"}, {"code": "zh", "name_en": "Chinese", "name_el": "Κινεζικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "ms", "native": "Helo", "latin": "Helo", "greek": "Χέλο"}],
  }],
  ["si", {
    languages: [{"code": "sl", "name_en": "Slovene", "name_el": "Σλοβενικά"}],
    hello: [{"lang": "sl", "native": "Živjo", "latin": "Živjo", "greek": "Ζίβιο"}],
  }],
  ["sk", {
    languages: [{"code": "sk", "name_en": "Slovak", "name_el": "Σλοβακικά"}],
    hello: [{"lang": "sk", "native": "Ahoj", "latin": "Ahoj", "greek": "Άχοϊ"}],
  }],
  ["sl", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "kri", "name_en": "Krio", "name_el": "Κρίο"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "kri", "native": "Kushɛ", "latin": "Kushɛ", "greek": "Κουσέ"}],
  }],
  ["sm", {
    languages: [{"code": "it", "name_en": "Italian", "name_el": "Ιταλικά"}],
    hello: [{"lang": "it", "native": "Ciao", "latin": "Ciao", "greek": "Τσάο"}],
  }],
  ["sn", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "wo", "name_en": "Wolof", "name_el": "Γουόλοφ"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["sr", {
    languages: [{"code": "nl", "name_en": "Dutch", "name_el": "Ολλανδικά"}, {"code": "srn", "name_en": "Sranan Tongo", "name_el": "Σρανάν Τόνγκο"}],
    hello: [{"lang": "nl", "native": "Hallo", "latin": "Hallo", "greek": "Χαλό"}, {"lang": "srn", "native": "Odi", "latin": "Odi", "greek": "Όντι"}],
  }],
  ["ss", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["st", {
    languages: [{"code": "pt", "name_en": "Portuguese", "name_el": "Πορτογαλικά"}],
    hello: [{"lang": "pt", "native": "Olá", "latin": "Olá", "greek": "Ολά"}],
  }],
  ["sv", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["sy", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["sz", {
    languages: [{"code": "ss", "name_en": "Swati", "name_el": "Σουάτι"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "ss", "native": "Sawubona", "latin": "Sawubona", "greek": "Σαουμπόνα"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["td", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}, {"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["tg", {
    languages: [{"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}, {"code": "ee", "name_en": "Ewe", "name_el": "Έουε"}],
    hello: [{"lang": "fr", "native": "Bonjour", "latin": "Bonjour", "greek": "Μπονζούρ"}],
  }],
  ["th", {
    languages: [{"code": "th", "name_en": "Thai", "name_el": "Ταϊλανδικά"}],
    hello: [{"lang": "th", "native": "สวัสดี", "latin": "Sawatdi", "greek": "Σαουαντί"}],
  }],
  ["tj", {
    languages: [{"code": "tg", "name_en": "Tajik", "name_el": "Τατζικικά"}, {"code": "ru", "name_en": "Russian", "name_el": "Ρωσικά"}],
    hello: [{"lang": "tg", "native": "Салом", "latin": "Salom", "greek": "Σαλόμ"}, {"lang": "ru", "native": "Привет", "latin": "Privet", "greek": "Πριβέτ"}],
  }],
  ["tm", {
    languages: [{"code": "tk", "name_en": "Turkmen", "name_el": "Τουρκμενικά"}],
    hello: [{"lang": "tk", "native": "Salam", "latin": "Salam", "greek": "Σαλάμ"}],
  }],
  ["tn", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["to", {
    languages: [{"code": "to", "name_en": "Tongan", "name_el": "Τονγκανά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "to", "native": "Mālō e lelei", "latin": "Mālō e lelei", "greek": "Μάλο ε λελέι"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["tr", {
    languages: [{"code": "tr", "name_en": "Turkish", "name_el": "Τουρκικά"}],
    hello: [{"lang": "tr", "native": "Merhaba", "latin": "Merhaba", "greek": "Μέρχαμπα"}],
  }],
  ["tt", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["tv", {
    languages: [{"code": "tvl", "name_en": "Tuvaluan", "name_el": "Τουβαλουανά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "tvl", "native": "Talofa", "latin": "Talofa", "greek": "Ταλόφα"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["tw", {
    languages: [{"code": "zh", "name_en": "Mandarin Chinese", "name_el": "Κινεζικά (Μανδαρινικά)"}],
    hello: [{"lang": "zh", "native": "你好", "latin": "Nǐ hǎo", "greek": "Νι χάο"}],
  }],
  ["tz", {
    languages: [{"code": "sw", "name_en": "Swahili", "name_el": "Σουαχίλι"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "sw", "native": "Habari", "latin": "Habari", "greek": "Χαμπάρι"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ua", {
    languages: [{"code": "uk", "name_en": "Ukrainian", "name_el": "Ουκρανικά"}],
    hello: [{"lang": "uk", "native": "Привіт", "latin": "Pryvit", "greek": "Πριβίτ"}],
  }],
  ["ug", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "sw", "name_en": "Swahili", "name_el": "Σουαχίλι"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "sw", "native": "Habari", "latin": "Habari", "greek": "Χαμπάρι"}],
  }],
  ["us", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["uy", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["uz", {
    languages: [{"code": "uz", "name_en": "Uzbek", "name_el": "Ουζμπεκικά"}],
    hello: [{"lang": "uz", "native": "Salom", "latin": "Salom", "greek": "Σαλόμ"}],
  }],
  ["va", {
    languages: [{"code": "it", "name_en": "Italian", "name_el": "Ιταλικά"}, {"code": "la", "name_en": "Latin", "name_el": "Λατινικά"}],
    hello: [{"lang": "it", "native": "Ciao", "latin": "Ciao", "greek": "Τσάο"}, {"lang": "la", "native": "Salve", "latin": "Salve", "greek": "Σάλβε"}],
  }],
  ["vc", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ve", {
    languages: [{"code": "es", "name_en": "Spanish", "name_el": "Ισπανικά"}],
    hello: [{"lang": "es", "native": "Hola", "latin": "Hola", "greek": "Όλα"}],
  }],
  ["vn", {
    languages: [{"code": "vi", "name_en": "Vietnamese", "name_el": "Βιετναμικά"}],
    hello: [{"lang": "vi", "native": "Xin chào", "latin": "Xin chào", "greek": "Σιν τσάο"}],
  }],
  ["vu", {
    languages: [{"code": "bi", "name_en": "Bislama", "name_el": "Μπισλαμά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "fr", "name_en": "French", "name_el": "Γαλλικά"}],
    hello: [{"lang": "bi", "native": "Halo", "latin": "Halo", "greek": "Χάλο"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["ws", {
    languages: [{"code": "sm", "name_en": "Samoan", "name_el": "Σαμοανά"}, {"code": "en", "name_en": "English", "name_el": "Αγγλικά"}],
    hello: [{"lang": "sm", "native": "Talofa", "latin": "Talofa", "greek": "Ταλόφα"}, {"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}],
  }],
  ["xk", {
    languages: [{"code": "sq", "name_en": "Albanian", "name_el": "Αλβανικά"}, {"code": "sr", "name_en": "Serbian", "name_el": "Σερβικά"}],
    hello: [{"lang": "sq", "native": "Përshëndetje", "latin": "Përshëndetje", "greek": "Περσεντέτιε"}, {"lang": "sr", "native": "Здраво", "latin": "Zdravo", "greek": "Ζδράβο"}],
  }],
  ["ye", {
    languages: [{"code": "ar", "name_en": "Arabic", "name_el": "Αραβικά"}],
    hello: [{"lang": "ar", "native": "مرحبا", "latin": "Marhaba", "greek": "Μάρχαμπα"}],
  }],
  ["za", {
    languages: [{"code": "zu", "name_en": "Zulu", "name_el": "Ζουλού"}, {"code": "xh", "name_en": "Xhosa", "name_el": "Κόσα"}, {"code": "af", "name_en": "Afrikaans", "name_el": "Αφρικάανς"}],
    hello: [{"lang": "zu", "native": "Sawubona", "latin": "Sawubona", "greek": "Σαουμπόνα"}, {"lang": "xh", "native": "Molo", "latin": "Molo", "greek": "Μόλο"}],
  }],
  ["zm", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "bem", "name_en": "Bemba", "name_el": "Μπέμπα"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "bem", "native": "Mwapoleni", "latin": "Mwapoleni", "greek": "Μουαπολένι"}],
  }],
  ["zw", {
    languages: [{"code": "en", "name_en": "English", "name_el": "Αγγλικά"}, {"code": "sn", "name_en": "Shona", "name_el": "Σόνα"}, {"code": "nd", "name_en": "Northern Ndebele", "name_el": "Ντεμπέλε"}],
    hello: [{"lang": "en", "native": "Hello", "latin": "Hello", "greek": "Χελόου"}, {"lang": "sn", "native": "Mhoro", "latin": "Mhoro", "greek": "Μχόρο"}],
  }],
];
export const GREETINGS: GreetingMap = Object.fromEntries(GREETING_ENTRIES);
