
const STOP_PATTERNS = [
  /^stop[.!?,\s]*$/i,
  /^stop please[.!?,\s]*$/i,
  /^unsubscribe[.!?,\s]*$/i,
  /^unsubscribe me[.!?,\s]*$/i,
  /^opt\s*out[.!?,\s]*$/i,
  /^don't message me[.!?,\s]*$/i,
  /^do not message me[.!?,\s]*$/i,
  /^don't contact me[.!?,\s]*$/i,
  /^do not contact me[.!?,\s]*$/i,
  /^no more messages[.!?,\s]*$/i,
  /^band karo[.!?,\s]*$/i,
  /^message mat karo[.!?,\s]*$/i,
  /^mat bhejo[.!?,\s]*$/i,
  /^बंद करो[.!?,\s]*$/,
  /^मैसेज मत करो[.!?,\s]*$/,
  /^நிறுத்து[.!?,\s]*$/,
  /^செய்தி அனுப்பாதே[.!?,\s]*$/,
];

const ABUSE_WORDS = [
  "fuck you",
  "f*** you",
  "idiot",
  "stupid",
  "useless",
  "pagal",
  "bakwas",
  "bewakoof",
  "scam",
  "fraud",
  "madarchod",
  "behenchod",
  "पागल",
  "बकवास",
  "முட்டாள்",
  "போடா",
];

export function isStopMessage(text = "") {
  const normalized = String(text).trim().toLowerCase();
  return STOP_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function isAbusiveMessage(text = "") {
  const normalized = String(text).toLowerCase();
  return ABUSE_WORDS.some((word) => normalized.includes(word));
}

export function isConfirmationMessage(text = "") {
  const normalized = String(text).trim().toLowerCase();
  return (
    /^(yes|yeah|yep|yup|ok|okay|sure|confirm|confirmed|correct|right|proceed|go ahead|yes,?\s*correct|yes,?\s*please|haan|han|ha|haanji|sahi|sahi hai|haan sahi hai|theek hai|thik hai|kar do|kardo|जी|हाँ|हां|हाँ,?\s*सही है|सही है|ठीक है|ஆம்|சரி|ஆமாம்)[.!?,\s]*$/i.test(
      normalized
    )
  );
}

export function classifyIntent(text = "") {
  const value = String(text).toLowerCase().trim();

  if (
    /\b(not mine|never ordered|did not order|didn't order|wrong order)\b/.test(value) ||
    /நான் ஆர்டர் செய்யவில்லை|நான் ஆர்டர் செய்யல/.test(value) ||
    /मैंने ऑर्डर नहीं किया/.test(value)
  ) return "never_ordered";

  if (
    /\b(refuse|reject|cancel|don't want|do not want|not interested)\b/.test(value) ||
    /வேண்டாம்|மறுக்கிறேன்/.test(value) ||
    /नहीं चाहिए|मना/.test(value)
  ) return "refusal";

  if (
    /\b(prepaid|pay online|online pay|online payment|payment link|upi|gpay|phonepe|paytm|online kar)\b/.test(value) ||
    /ஆன்லைன்|முன்பணம்|யூபிஐ/.test(value) ||
    /ऑनलाइन|प्रीपेड|यूपीआई/.test(value)
  ) return "prepaid";

  if (
    /\b(address|location|landmark|pincode|pin code|wrong address|change address)\b/.test(value) ||
    /முகவரி|அஞ்சல் குறியீடு/.test(value) ||
    /पता|पिनकोड/.test(value)
  ) return "address";

  if (
    /\b(reschedule|another day|tomorrow|deliver later|delivery date|change date|morning|afternoon|evening)\b/.test(value) ||
    /நாளை|வேறு நாள்|காலை|மாலை/.test(value) ||
    /कल|दूसरे दिन|सुबह|शाम/.test(value)
  ) return "reschedule";

  if (/^(hi|hello|hey|வணக்கம்|नमस्ते|हाय)\b/i.test(value)) {
    return "greeting";
  }

  return "other";
}

export function getReply(language, key) {
  const replies = {
    en: {
      greeting: "Hello! I'm contacting you about your delivery. How can I help?",
      askDate: "Please share your preferred delivery date in YYYY-MM-DD format and choose morning, afternoon, or evening.",
      askAddress: "Please share your complete address in this format: House/Flat and street | Landmark | City | 6-digit pincode.",
      askPrepaid: "Would you like to switch this Cash on Delivery order to prepaid? I can arrange the payment link.",
      askClarification: "Could you please tell me whether you want to reschedule, update your address, or switch to prepaid?",
      notOrdered: "I understand. Did you place this order? Please confirm once so I can update the delivery team.",
      refusal: "I understand. If you do not want this order, I can record your refusal and update the delivery team.",
      abusive: "I understand you're upset. I'll close this conversation now. Thank you.",
      stopped: "You have been opted out. We will not send you further delivery messages.",
      invalidAddress: "I couldn't validate those address details. Please check the landmark, city, and 6-digit pincode.",
      unserviceable: "Sorry, delivery is not available for that pincode. I'll pass this to our support team.",
      scheduled: "Your reattempt has been scheduled. Thank you!",
      addressUpdated: "Your delivery address has been updated successfully. Thank you!",
      prepaid: "Your order has been switched to prepaid. The payment link has been generated.",
      escalated: "I'll pass this to our support team for further assistance.",
      generic: "Thank you for your message. Would you prefer a new delivery date, an address update, or prepaid payment?",
    },
    hi: {
      greeting: "नमस्ते! आपकी डिलीवरी के बारे में संपर्क कर रहे हैं। हम आपकी कैसे मदद कर सकते हैं?",
      askDate: "कृपया तारीख YYYY-MM-DD में और सुबह, दोपहर या शाम का समय बताएं।",
      askAddress: "कृपया पूरा पता इस क्रम में भेजें: मकान/फ्लैट और सड़क | लैंडमार्क | शहर | 6 अंकों का पिनकोड।",
      askPrepaid: "क्या आप इस COD ऑर्डर को प्रीपेड करना चाहेंगे?",
      askClarification: "क्या आप डिलीवरी की तारीख बदलना, पता अपडेट करना या प्रीपेड करना चाहते हैं?",
      notOrdered: "समझ गया। क्या आपने यह ऑर्डर किया था? कृपया एक बार पुष्टि करें।",
      refusal: "समझ गया। मैं आपके ऑर्डर से इनकार की जानकारी डिलीवरी टीम को भेज सकता हूँ।",
      abusive: "मैं समझता हूँ कि आप परेशान हैं। मैं यह बातचीत बंद कर रहा हूँ। धन्यवाद।",
      stopped: "आपको संदेशों से बाहर कर दिया गया है। अब आपको डिलीवरी संदेश नहीं भेजे जाएंगे।",
      invalidAddress: "पते की जानकारी सही नहीं लग रही। कृपया लैंडमार्क, शहर और 6 अंकों का पिनकोड जाँचें।",
      unserviceable: "क्षमा करें, इस पिनकोड पर डिलीवरी उपलब्ध नहीं है। मैं सहायता टीम को जानकारी भेजूँगा।",
      scheduled: "आपकी डिलीवरी का नया प्रयास तय कर दिया गया है। धन्यवाद!",
      addressUpdated: "आपका डिलीवरी पता अपडेट कर दिया गया है। धन्यवाद!",
      prepaid: "आपका ऑर्डर प्रीपेड में बदल दिया गया है और पेमेंट लिंक तैयार है।",
      escalated: "मैं आपकी समस्या सहायता टीम को भेज रहा हूँ।",
      generic: "क्या आप नई डिलीवरी तारीख, पता अपडेट या प्रीपेड भुगतान चाहते हैं?",
    },
    hinglish: {
      greeting: "Namaste! Aapki delivery ke baare mein message kar rahe hain. Hum kaise help kar sakte hain?",
      askDate: "Please date YYYY-MM-DD format mein aur morning, afternoon ya evening slot bhejiye.",
      askAddress: "Complete address is format mein bhejiye: House/Flat and street | Landmark | City | 6-digit pincode.",
      askPrepaid: "Kya aap COD order ko prepaid mein switch karna chahenge?",
      askClarification: "Aap delivery reschedule, address update ya prepaid payment mein se kya chahenge?",
      notOrdered: "Samajh gaya. Kya aapne ye order place kiya tha? Please ek baar confirm kijiye.",
      refusal: "Samajh gaya. Main aapka refusal delivery team ko update kar sakta hoon.",
      abusive: "Main samajh sakta hoon ki aap pareshan hain. Main conversation close kar raha hoon. Dhanyavaad.",
      stopped: "Aapko messages se opt out kar diya gaya hai. Ab delivery messages nahi bheje jayenge.",
      invalidAddress: "Address details verify nahi ho paayi. Please landmark, city aur 6-digit pincode check kijiye.",
      unserviceable: "Sorry, is pincode par delivery available nahi hai. Main support team ko inform karunga.",
      scheduled: "Aapki delivery ka reattempt schedule ho gaya hai. Dhanyavaad!",
      addressUpdated: "Aapka delivery address successfully update ho gaya hai. Dhanyavaad!",
      prepaid: "Aapka order prepaid mein switch ho gaya hai. Payment link generate ho gaya hai.",
      escalated: "Main aapki request support team ko forward kar raha hoon.",
      generic: "Aap new delivery date, address update ya prepaid payment mein se kya chahenge?",
    },
    ta: {
      greeting: "வணக்கம்! உங்கள் டெலிவரி குறித்து தொடர்பு கொள்கிறோம். நாங்கள் எப்படி உதவலாம்?",
      askDate: "YYYY-MM-DD வடிவில் தேதியையும் காலை, மதியம் அல்லது மாலை நேரத்தையும் தெரிவிக்கவும்.",
      askAddress: "முழு முகவரியை இவ்வாறு அனுப்பவும்: வீட்டு எண் மற்றும் தெரு | அடையாளம் | நகரம் | 6 இலக்க அஞ்சல் குறியீடு.",
      askPrepaid: "இந்த COD ஆர்டரை முன்பணம் செலுத்தும் முறைக்கு மாற்ற விரும்புகிறீர்களா?",
      askClarification: "டெலிவரி தேதியை மாற்றவா, முகவரியைப் புதுப்பிக்கவா அல்லது முன்பணம் செலுத்தவா விரும்புகிறீர்கள்?",
      notOrdered: "புரிகிறது. இந்த ஆர்டரை நீங்கள் செய்தீர்களா? ஒருமுறை உறுதிப்படுத்தவும்.",
      refusal: "புரிகிறது. உங்கள் மறுப்பை டெலிவரி குழுவிடம் தெரிவிக்கிறேன்.",
      abusive: "நீங்கள் வருத்தத்தில் இருப்பதை புரிந்துகொள்கிறேன். இந்த உரையாடலை முடிக்கிறேன். நன்றி.",
      stopped: "உங்கள் விருப்பப்படி செய்திகள் நிறுத்தப்பட்டுள்ளன. இனி டெலிவரி செய்திகள் அனுப்பப்படாது.",
      invalidAddress: "முகவரி விவரங்களைச் சரிபார்க்க முடியவில்லை. அடையாளம், நகரம் மற்றும் 6 இலக்க குறியீட்டைச் சரிபார்க்கவும்.",
      unserviceable: "மன்னிக்கவும், இந்த அஞ்சல் குறியீட்டிற்கு டெலிவரி இல்லை. உதவிக் குழுவிடம் தெரிவிக்கிறேன்.",
      scheduled: "உங்கள் டெலிவரி மீண்டும் முயற்சிக்க திட்டமிடப்பட்டுள்ளது. நன்றி!",
      addressUpdated: "உங்கள் டெலிவரி முகவரி புதுப்பிக்கப்பட்டது. நன்றி!",
      prepaid: "உங்கள் ஆர்டர் முன்பணம் முறைக்கு மாற்றப்பட்டது. கட்டண இணைப்பு உருவாக்கப்பட்டுள்ளது.",
      escalated: "உங்கள் கோரிக்கையை உதவிக் குழுவிடம் அனுப்புகிறேன்.",
      generic: "புதிய டெலிவரி தேதி, முகவரி புதுப்பிப்பு அல்லது முன்பணம் செலுத்துதல் — எது வேண்டும்?",
    },
  };

  return replies[language]?.[key] || replies.en[key] || replies.en.generic;
}

export function getReasonGreeting(language, reasonCode) {
  const reason = String(reasonCode || "").toUpperCase();

  const greetings = {
    en: {
      CUSTOMER_NOT_REACHABLE:
        "Hello! We tried delivering your order today, but couldn't reach you. When would you like us to re-attempt delivery (date and morning, afternoon, or evening slot)?",
      ADDRESS_ISSUE:
        "Hello! Our courier couldn't locate your delivery address. Please share your updated house/flat, street, landmark, and 6-digit pincode.",
      FUTURE_DELIVERY_REQUESTED:
        "Hello! We noted you asked for delivery on another day. Which date (within 3 days, excluding Sunday) and slot (morning, afternoon, or evening) works best for you?",
      CUSTOMER_REFUSED:
        "Hello! Our courier marked your order as refused. Did you want to cancel/return it, or would you like us to re-attempt delivery?",
      COD_NOT_READY:
        "Hello! Your cash-on-delivery attempt couldn't be completed because cash wasn't ready. Would you like to switch to prepaid online payment or reschedule delivery?",
    },
    hi: {
      CUSTOMER_NOT_REACHABLE:
        "नमस्ते! आज आपकी डिलीवरी का प्रयास किया गया था, लेकिन आपसे संपर्क नहीं हो सका। कृपया बताएं कि हम किस दिन और समय (सुबह, दोपहर या शाम) दोबारा प्रयास करें?",
      ADDRESS_ISSUE:
        "नमस्ते! हमारे डिलीवरी पार्टनर को आपका पता ढूंढने में दिक्कत हुई। कृपया अपना पूरा पता, लैंडमार्क और 6 अंकों का पिनकोड साझा करें।",
      FUTURE_DELIVERY_REQUESTED:
        "नमस्ते! आपने किसी और दिन डिलीवरी का अनुरोध किया था। कृपया अगले 3 दिनों में (रविवार छोड़कर) तारीख और सुबह, दोपहर या शाम का स्लॉट बताएं।",
      CUSTOMER_REFUSED:
        "नमस्ते! आपके ऑर्डर को अस्वीकृत (refused) के रूप में दर्ज किया गया है। क्या आप इसे रद्द करना चाहते हैं या दोबारा डिलीवरी चाहते हैं?",
      COD_NOT_READY:
        "नमस्ते! नकद राशि तैयार न होने के कारण आपकी COD डिलीवरी पूरी नहीं हो सकी। क्या आप ऑनलाइन प्रीपेड भुगतान पर स्विच करना चाहेंगे?",
    },
    hinglish: {
      CUSTOMER_NOT_REACHABLE:
        "Namaste! Aaj aapki delivery attempt ki gayi thi par aapse contact nahi ho paaya. Aap kis din aur kis slot (morning, afternoon, evening) mein delivery chahenge?",
      ADDRESS_ISSUE:
        "Namaste! Courier ko aapka address dhundhne mein dikkat aayi. Please apna house/flat, street, landmark aur 6-digit pincode share kijiye.",
      FUTURE_DELIVERY_REQUESTED:
        "Namaste! Aapne kisi aur din delivery ke liye kaha tha. Agle 3 din mein (Sunday chhodkar) kaunsi date aur slot (morning, afternoon, evening) sahi rahega?",
      CUSTOMER_REFUSED:
        "Namaste! Aapka order refused mark hua hai. Kya aap order cancel karna chahte hain ya hum re-attempt schedule karein?",
      COD_NOT_READY:
        "Namaste! Cash ready na hone ki wajah se aapki COD delivery complete nahi ho paayi. Kya aap online prepaid payment mein switch karna chahenge?",
    },
    ta: {
      CUSTOMER_NOT_REACHABLE:
        "வணக்கம்! இன்று உங்கள் ஆர்டரை டெலிவரி செய்ய முயன்றோம், ஆனால் தொடர்பு கொள்ள முடியவில்லை. எந்த நாளில், எந்த நேரத்தில் (காலை, மதியம், மாலை) மீண்டும் முயற்சிக்கலாம்?",
      ADDRESS_ISSUE:
        "வணக்கம்! உங்கள் முகவரியைக் கண்டறிவதில் சிக்கல் ஏற்பட்டது. தயவுசெய்து உங்கள் முழு முகவரி, அடையாளம் மற்றும் 6 இலக்க அஞ்சல் குறியீட்டைப் பகிரவும்.",
      FUTURE_DELIVERY_REQUESTED:
        "வணக்கம்! வேறொரு நாளில் டெலிவரி கேட்டிருந்தீர்கள். அடுத்த 3 நாட்களுக்குள் (ஞாயிறு தவிர்த்து) எந்த தேதியும் நேரமும் (காலை, மதியம், மாலை) வசதியாக இருக்கும்?",
      CUSTOMER_REFUSED:
        "வணக்கம்! உங்கள் ஆர்டர் மறுக்கப்பட்டதாகப் பதிவாகியுள்ளது. இதை ரத்து செய்ய விரும்புகிறீர்களா அல்லது மீண்டும் டெலிவரி செய்யலாமா?",
      COD_NOT_READY:
        "வணக்கம்! பணம் தயாராக இல்லாததால் COD டெலிவரி முடியவில்லை. ஆன்லைன் முன்பணம் (prepaid) முறைக்கு மாற்ற விரும்புகிறீர்களா?",
    },
  };

  const langMap = greetings[language] || greetings.en;
  return langMap[reason] || getReply(language, "greeting");
}

export function formatConfirmationPrompt(language, action, details = {}) {
  const lang = ["en", "hi", "hinglish", "ta"].includes(language) ? language : "en";

  if (action === "reschedule") {
    const { date, slot } = details;
    const map = {
      en: `Just to confirm: should I schedule your delivery re-attempt for ${date} (${slot} slot)?`,
      hi: `पुष्टि करें: क्या मैं आपकी डिलीवरी ${date} (${slot} स्लॉट) के लिए तय कर दूँ?`,
      hinglish: `Confirm kijiye: kya main aapki delivery ${date} (${slot} slot) ke liye schedule kar doon?`,
      ta: `உறுதிப்படுத்தவும்: உங்கள் டெலிவரியை ${date} (${slot}) நேரத்திற்கு திட்டமிடலாமா?`,
    };
    return map[lang];
  }

  if (action === "address") {
    const { line1, landmark, city, pincode } = details;
    const map = {
      en: `Just to confirm your updated address: ${line1}, near ${landmark}, ${city} - ${pincode}. Is this correct?`,
      hi: `कृपया पते की पुष्टि करें: ${line1}, पास में ${landmark}, ${city} - ${pincode}. क्या यह सही है?`,
      hinglish: `Please address confirm kijiye: ${line1}, near ${landmark}, ${city} - ${pincode}. Kya yeh sahi hai?`,
      ta: `முகவரியை உறுதிப்படுத்தவும்: ${line1}, அருகில் ${landmark}, ${city} - ${pincode}. இது சரியா?`,
    };
    return map[lang];
  }

  if (action === "prepaid") {
    const map = {
      en: "Just to confirm: should I switch your COD order to prepaid and send the online payment link?",
      hi: "पुष्टि करें: क्या मैं आपका COD ऑर्डर प्रीपेड में बदलकर ऑनलाइन पेमेंट लिंक भेज दूँ?",
      hinglish: "Confirm kijiye: kya main aapka COD order prepaid mein switch karke payment link bhej doon?",
      ta: "உறுதிப்படுத்தவும்: உங்கள் COD ஆர்டரை முன்பணம் முறைக்கு மாற்றி கட்டண இணைப்பை அனுப்பலாமா?",
    };
    return map[lang];
  }

  return getReply(lang, "askClarification");
}

export function isTerminalConversation(status) {
  return ["resolved", "escalated", "closed", "opted_out"].includes(status);
}
