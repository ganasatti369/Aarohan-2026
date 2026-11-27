import {
  decisionReportSchema,
  getDistrictById,
  type DecisionReport,
  type FarmMessage,
  type FarmProfile,
  type Language,
} from "./agri-shared";
import { pesticideCatalog } from "./pesticides-catalog";

type CropScenario = "rice" | "tomato" | "cotton" | "maize" | "groundnut";

function detectScenario(text: string, profile?: FarmProfile): CropScenario {
  const combined = `${text} ${profile?.currentCrop ?? ""}`.toLowerCase();
  if (/tomato|blight|టమాటా|टमाटर/.test(combined)) return "tomato";
  if (/cotton|whitefly|jassid|bollworm|పత్తి|कपास/.test(combined)) return "cotton";
  if (/maize|corn|armyworm|మొక్కజొన్న|मक्का/.test(combined)) return "maize";
  if (/groundnut|peanut|tikka|వేరుశనగ|मूंगफली/.test(combined)) return "groundnut";
  return "rice";
}

export function buildFallbackDecision(
  query: string,
  language: Language,
  profile?: FarmProfile,
  hasImage = false,
): DecisionReport {
  const scenario = detectScenario(query, profile);
  const district = getDistrictById(profile?.districtId ?? "guntur");

  if (language === "Telugu") {
    const byCrop: Record<CropScenario, DecisionReport> = {
      rice: {
        crop: "వరి (Paddy)",
        diseaseName: hasImage
          ? "వరి ఆకు అగ్గి తెగులు (Leaf Blast — దృశ్య అంచనా)"
          : "వరి ఆకు అగ్గి తెగులు & పోషక ఒత్తిడి",
        confidence: hasImage ? 86 : 79,
        severity: "Moderate",
        symptoms: [
          "ఆకులపై డైమండ్ ఆకారంలో బూడిద లేదా గోధుమ రంగు మచ్చలు",
          "మచ్చల చుట్టూ పసుపు అంచు కనిపించడం",
          "తేమ ఎక్కువగా ఉన్నప్పుడు మచ్చలు వేగంగా కలవడం",
        ],
        organicTreatment: [
          "లీటరు నీటికి 5 గ్రాముల సూడోమోనాస్ ఫ్లోరోసెన్స్ కలిపి పిచికారీ చేయండి.",
          "లీటరు నీటికి 3 మి.లీ వేప నూనె (1500 PPM) కలిపి సాయంత్రం పిచికారీ చేయండి.",
        ],
        chemicalTreatment: [
          "ట్రైసైక్లజోల్ 75% WP (0.6 గ్రా/లీటరు నీటికి) లేదా ఎకరానికి 120 గ్రా పిచికారీ చేయండి.",
          "అధిక యూరియా ఎరువును తాత్కాలికంగా ఆపి, పొటాష్ సమతుల్యతను పాటించండి.",
        ],
        preventiveMeasures: [
          "పొలంలో ఎక్కువ నీరు నిలవకుండా తేలికపాటి నీటి తడులు ఇవ్వండి.",
          "గట్లపై కలుపు మొక్కలను శుభ్రంగా ఉంచండి.",
        ],
        nextBestActions: [
          "పొలంలో 5–10 మొక్కలను పరిశీలించి మచ్చలు వ్యాపిస్తున్నాయో చూడండి.",
          "వర్షం లేని ఉదయం లేదా సాయంత్రం వేళలో మందు పిచికారీ చేయండి.",
          "తదుపరి యూరియా దఫా మోతాదును 25% తగ్గించండి.",
          "విస్తరణ అధికారిని సంప్రదించి సురక్షిత మోతాదును నిర్ధారించండి.",
        ],
        recommendedPesticideId: "tricyclazole-75",
        harvestTiming: {
          recommendation: `${district.name} మార్కెట్‌లో 1–2 నెలలు నిల్వ చేసిన మంచి గ్రేడ్ వరికి +10% నుండి +14% అధిక ధర వచ్చే అవకాశం ఉంది.`,
          sellNowPriceRange: "₹2,180 – ₹2,320 / క్వింటాల్",
          wait1To3MonthsPriceRange: "₹2,420 – ₹2,600 / క్వింటాల్",
          weatherRiskWarning:
            "కోత సమయంలో అకాల వర్షం వస్తే ధాన్యం తేమ 17% దాటి ధర తగ్గవచ్చు; తడవకుండా టార్పాలిన్ సిద్ధంగా ఉంచండి.",
          priceTrend: [
            { month: "ఇప్పుడు", pricePerQuintal: 2240 },
            { month: "+1 నెల", pricePerQuintal: 2350 },
            { month: "+2 నెలలు", pricePerQuintal: 2480 },
            { month: "+3 నెలలు", pricePerQuintal: 2540 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "మినుము లేదా పెసర (పప్పుధాన్యాలు)",
          nutrientRestoration: "పప్పుధాన్యాల వేర్లలోని రైజోబియం బ్యాక్టీరియా నేలలో నత్రజనిని సహజంగా పెంచుతుంది.",
          moistureBenefit: "వరి తర్వాత మిగిలిన నేల తేమతోనే తక్కువ నీటితో పండుతుంది.",
          sowingWindow: "రబీ / వరి కోత తర్వాత 10 రోజుల్లోపు విత్తుకోవచ్చు.",
        },
        summaryForSpeech: `మీ వరి పంటలో ఆకు అగ్గి తెగులు లక్షణాలు ఉండవచ్చు. ముందుగా పొలంలో అధిక నత్రజని ఎరువు ఆపి, లీటరు నీటికి 0.6 గ్రాముల ట్రైసైక్లజోల్ లేదా సేంద్రీయంగా సూడోమోనాస్ పిచికారీ చేయండి. వర్ష సూచన ఉన్నందున కోత సమయంలో జాగ్రత్త తీసుకోండి. తదుపరి పంటగా మినుము లేదా పెసర వేస్తే నేల బలం పెరుగుతుంది.`,
        isDemoFallback: true,
      },
      tomato: {
        crop: "టమాటా (Tomato)",
        diseaseName: "ముందస్తు ఆకు మాడు తెగులు (Early Blight)",
        confidence: 84,
        severity: "Moderate",
        symptoms: ["కింది ఆకులపై వలయాకారంలో గోధుమ రంగు మచ్చలు", "మచ్చల చుట్టూ ఆకులు పసుపు రంగులోకి మారి రాలడం"],
        organicTreatment: [
          "ట్రైకోడెర్మా విరిడే 5 గ్రా/లీటరు నీటితో వేర్ల దగ్గర పోయండి.",
          "వేప నూనె 1500 PPM (3 మి.లీ/లీటరు) వారానికి ఒకసారి పిచికారీ చేయండి.",
        ],
        chemicalTreatment: [
          "మాంకోజెబ్ 75% WP (2.5 గ్రా/లీటరు నీటికి) పిచికారీ చేయండి.",
          "బ్యాక్టీరియా మచ్చలు ఉంటే కాపర్ ఆక్సీక్లోరైడ్ (2.5 గ్రా/లీటరు) వాడండి.",
        ],
        preventiveMeasures: [
          "కింది భాగంలో దెబ్బతిన్న ఆకులను తొలగించి పొలం బయట వేయండి.",
          "ఆకులపై నీరు పడకుండా డ్రిప్ లేదా బోదె పద్ధతిలో నీరు పెట్టండి.",
        ],
        nextBestActions: [
          "బాగా పండిన మరియు తెగులు సోకిన ఆకులను వెంటనే తీసివేయండి.",
          "మాంకోజెబ్ లేదా సేంద్రీయ వేప నూనె సాయంత్రం పిచికారీ చేయండి.",
          "మొక్కల చుట్టూ గాలి ఆడేలా చూసుకోండి.",
        ],
        recommendedPesticideId: "mancozeb-75",
        harvestTiming: {
          recommendation: "టమాటా త్వరగా చెడిపోయే పంట కాబట్టి 75–80% ఎరుపు దశలో కోసి స్థానిక మండిలో అమ్మడం ఉత్తమం.",
          sellNowPriceRange: "₹1,650 – ₹2,100 / క్వింటాల్",
          wait1To3MonthsPriceRange: "₹1,900 – ₹2,450 / క్వింటాల్ (కొత్త కాయలకు)",
          weatherRiskWarning: "అధిక వర్షం వల్ల కాయలు పగిలే ప్రమాదం ఉంది; కోత తర్వాత నీడలో గ్రేడింగ్ చేయండి.",
          priceTrend: [
            { month: "ఇప్పుడు", pricePerQuintal: 1850 },
            { month: "+1 నెల", pricePerQuintal: 2050 },
            { month: "+2 నెలలు", pricePerQuintal: 2220 },
            { month: "+3 నెలలు", pricePerQuintal: 2150 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "మొక్కజొన్న లేదా వేరుశనగ",
          nutrientRestoration: "టమాటా కుటుంబానికి భిన్నమైన పంట వేయడం వల్ల నేలలోని తెగుళ్ల చక్రం విరిగిపోతుంది.",
          moistureBenefit: "నీటి వినియోగ సామర్థ్యాన్ని పెంచి నేల నిర్మాణాన్ని మెరుగుపరుస్తుంది.",
          sowingWindow: "టమాటా కోత ముగిసిన 2 వారాల తర్వాత నేల ఎండబెట్టి విత్తుకోండి.",
        },
        summaryForSpeech: `టమాటాలో ఆకు మాడు తెగులు కనిపిస్తోంది. ముందుగా కింది పసుపు ఆకులను తీసివేసి, లీటరు నీటికి 2.5 గ్రాముల మాంకోజెబ్ లేదా వేప నూనె పిచికారీ చేయండి. పంట తర్వాత మొక్కజొన్న లేదా వేరుశనగ పంట మార్పిడి చేయండి.`,
        isDemoFallback: true,
      },
      cotton: {
        crop: "పత్తి (Cotton)",
        diseaseName: "తెల్లదోమ & రసం పీల్చు పురుగుల ఉధృతి",
        confidence: 83,
        severity: "Moderate",
        symptoms: ["ఆకులు పైకి లేదా కిందికి ముడుచుకోవడం", "ఆకుల కింద చిన్న పచ్చ/తెల్ల దోమలు"],
        organicTreatment: ["ఎకరానికి 8–10 పసుపు జిగురు అట్టలు పెట్టండి.", "వేప నూనె 3 మి.లీ/లీటరు పిచికారీ చేయండి."],
        chemicalTreatment: ["ఇమిడాక్లోప్రిడ్ 17.8% SL (0.5 మి.లీ/లీటరు నీటికి) పిచికారీ చేయండి."],
        preventiveMeasures: ["అధిక నత్రజని ఎరువులు వాడకండి."],
        nextBestActions: [
          "ఆకుల అడుగు భాగాన్ని పరీక్షించండి.",
          "పసుపు జిగురు అట్టలు అమర్చండి.",
          "మొదట వేప నూనె, అవసరమైతే ఇమిడాక్లోప్రిడ్ పిచికారీ చేయండి.",
        ],
        recommendedPesticideId: "imidacloprid-17",
        harvestTiming: {
          recommendation:
            "కాయలు పూర్తిగా పగిలిన తర్వాత పొడి వాతావరణంలో దూది ఏరి, శుభ్రమైన గ్రేడ్‌లో నిల్వ చేస్తే మంచి ధర లభిస్తుంది.",
          sellNowPriceRange: "₹6,750 – ₹7,100 / క్వింటాల్",
          wait1To3MonthsPriceRange: "₹7,200 – ₹7,650 / క్వింటాల్",
          weatherRiskWarning: "వర్షపు తేమ వల్ల దూది రంగు మారకుండా పొడి గిడ్డంగిలో ఉంచండి.",
          priceTrend: [
            { month: "ఇప్పుడు", pricePerQuintal: 6900 },
            { month: "+1 నెల", pricePerQuintal: 7150 },
            { month: "+2 నెలలు", pricePerQuintal: 7380 },
            { month: "+3 నెలలు", pricePerQuintal: 7500 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "సోయాబీన్ లేదా పెసర / శనగ",
          nutrientRestoration: "లోతైన పత్తి వేర్ల తర్వాత పప్పుధాన్యాలు వేస్తే నేల నత్రజని తిరిగి సమృద్ధి అవుతుంది.",
          moistureBenefit: "తక్కువ నీటి అవసరంతో నేల సారాన్ని కాపాడుతుంది.",
          sowingWindow: "పత్తి తీత పూర్తయిన తర్వాత తదుపరి సీజన్ ప్రారంభంలో.",
        },
        summaryForSpeech: `పత్తి పంటలో రసం పీల్చు పురుగులు ఉన్నట్లు ఉంది. ముందుగా వేప నూనె లేదా ఇమిడాక్లోప్రిడ్ 0.5 మి.లీ ప్రతి లీటరు నీటికి కలిపి పిచికారీ చేయండి. దూదిని 1–2 నెలలు పొడిగా నిల్వ చేస్తే మెరుగైన ధర వచ్చే అవకాశం ఉంది.`,
        isDemoFallback: true,
      },
      maize: {
        crop: "మొక్కజొన్న (Maize)",
        diseaseName: "కత్తెర పురుగు (Fall Armyworm) నష్టం",
        confidence: 87,
        severity: "High",
        symptoms: ["మొక్కజొన్న సుడిలో ఆకులు రంధ్రాలుగా తినబడటం", "సుడి లోపల రంపపు పొట్టు లాంటి విసర్జన"],
        organicTreatment: ["బ్యూవేరియా బాసియానా (5 గ్రా/లీటరు) సాయంత్రం సుడిలో పిచికారీ చేయండి."],
        chemicalTreatment: ["ఇమామెక్టిన్ బెంజోయేట్ 5% SG (0.4 గ్రా/లీటరు నీటికి) సుడిలోకి పిచికారీ చేయండి."],
        preventiveMeasures: ["ఎకరానికి 4–5 ఫెరోమోన్ ట్రాప్స్ పెట్టండి."],
        nextBestActions: [
          "10% కంటే ఎక్కువ మొక్కల్లో సుడి నష్టం ఉంటే వెంటనే చర్య తీసుకోండి.",
          "మందును నేరుగా సుడిలోకి పడేలా పిచికారీ చేయండి.",
          "సాయంత్రం సమయంలో మాత్రమే పిచికారీ చేయండి.",
        ],
        recommendedPesticideId: "emamectin-benzoate",
        harvestTiming: {
          recommendation: "కండెలు గట్టిపడి తేమ 18% కంటే తగ్గిన తర్వాత కోసి ఎండబెట్టి అమ్మండి.",
          sellNowPriceRange: "₹2,050 – ₹2,220 / క్వింటాల్",
          wait1To3MonthsPriceRange: "₹2,280 – ₹2,460 / క్వింటాల్",
          weatherRiskWarning: "ధాన్యం తేమ ఎక్కువగా ఉంటే ఫంగస్ రాకుండా బాగా ఆరబెట్టండి.",
          priceTrend: [
            { month: "ఇప్పుడు", pricePerQuintal: 2120 },
            { month: "+1 నెల", pricePerQuintal: 2240 },
            { month: "+2 నెలలు", pricePerQuintal: 2350 },
            { month: "+3 నెలలు", pricePerQuintal: 2420 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "వేరుశనగ లేదా కంది / మినుము",
          nutrientRestoration: "మొక్కజొన్న ఎక్కువగా ఉపయోగించిన నత్రజనిని పప్పుధాన్యాలు భర్తీ చేస్తాయి.",
          moistureBenefit: "నేలలో సేంద్రీయ కర్బనాన్ని పెంచుతుంది.",
          sowingWindow: "మొక్కజొన్న కోత తర్వాత వెంటనే దుక్కి చేసి విత్తండి.",
        },
        summaryForSpeech: `మొక్కజొన్నలో కత్తెర పురుగు లక్షణాలు కనిపిస్తున్నాయి. లీటరు నీటికి 0.4 గ్రాముల ఇమామెక్టిన్ బెంజోయేట్ లేదా బ్యూవేరియా బాసియానాను నేరుగా సుడిలో పిచికారీ చేయండి.`,
        isDemoFallback: true,
      },
      groundnut: {
        crop: "వేరుశనగ (Groundnut)",
        diseaseName: "టిక్కా ఆకు మచ్చ తెగులు (Tikka Leaf Spot)",
        confidence: 85,
        severity: "Moderate",
        symptoms: ["ఆకులపై ముదురు గోధుమ మచ్చలు, చుట్టూ పసుపు వలయం"],
        organicTreatment: ["వేప + పొంగామియా నూనె (3 మి.లీ/లీటరు) మరియు ట్రైకోడెర్మా వాడండి."],
        chemicalTreatment: ["మాంకోజెబ్ 75% WP (2.5 గ్రా/లీటరు) లేదా ప్రోపికొనజోల్ (1 మి.లీ/లీటరు) పిచికారీ చేయండి."],
        preventiveMeasures: ["పంట అవశేషాలను పొలంలో శుభ్రం చేయండి."],
        nextBestActions: [
          "రాత్రి తేమ ఎక్కువగా ఉన్నప్పుడు ఆకులను పరిశీలించండి.",
          "మాంకోజెబ్ పిచికారీ చేసి 10 రోజుల తర్వాత మళ్ళీ చూడండి.",
          "కాయలు ఊరే సమయంలో పొటాష్ పోషణ సరిచూసుకోండి.",
        ],
        recommendedPesticideId: "mancozeb-75",
        harvestTiming: {
          recommendation: "లోపలి కాయల పొట్టు నల్లగా మారినప్పుడు తవ్వి, బాగా ఆరబెట్టి విక్రయించండి.",
          sellNowPriceRange: "₹6,100 – ₹6,450 / క్వింటాల్",
          wait1To3MonthsPriceRange: "₹6,550 – ₹6,950 / క్వింటాల్",
          weatherRiskWarning: "తడిగా ఉన్న కాయలను నిల్వ చేస్తే ఆఫ్లాటాక్సిన్ ఫంగస్ వస్తుంది.",
          priceTrend: [
            { month: "ఇప్పుడు", pricePerQuintal: 6250 },
            { month: "+1 నెల", pricePerQuintal: 6480 },
            { month: "+2 నెలలు", pricePerQuintal: 6720 },
            { month: "+3 నెలలు", pricePerQuintal: 6880 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "సజ్జ / జొన్న లేదా వరి",
          nutrientRestoration: "వేరుశనగ పెంచిన నత్రజనిని తృణధాన్య పంటలు సమర్థంగా వాడుకుంటాయి.",
          moistureBenefit: "తదుపరి పంటకు తక్కువ ఎరువు ఖర్చు అవుతుంది.",
          sowingWindow: "వేరుశనగ కోత తర్వాత తదుపరి వానాకాలం లేదా రబీలో.",
        },
        summaryForSpeech: `వేరుశనగలో టిక్కా ఆకు మచ్చ తెగులు కనిపిస్తోంది. లీటరు నీటికి 2.5 గ్రాముల మాంకోజెబ్ పిచికారీ చేయండి. కాయలను బాగా ఆరబెట్టిన తర్వాతే నిల్వ లేదా అమ్మకం చేయండి.`,
        isDemoFallback: true,
      },
    };
    return byCrop[scenario];
  }

  if (language === "Hindi") {
    const byCrop: Record<CropScenario, DecisionReport> = {
      rice: {
        crop: "धान (Paddy)",
        diseaseName: hasImage
          ? "धान का पत्ती ब्लास्ट रोग (Leaf Blast — दृश्य अनुमान)"
          : "धान पत्ती ब्लास्ट व पोषण तनाव",
        confidence: hasImage ? 86 : 79,
        severity: "Moderate",
        symptoms: [
          "पत्तियों पर हीरे (डायमंड) के आकार के भूरे-स्लेटी धब्बे",
          "धब्बों के किनारे पीला घेरा दिखाई देना",
          "अधिक नमी में धब्बों का तेजी से आपस में मिलना",
        ],
        organicTreatment: [
          "स्यूडोमोनास फ्लोरोसेंस 5 ग्राम प्रति लीटर पानी में घोलकर छिड़काव करें।",
          "नीम तेल 1500 PPM (3 मिली प्रति लीटर पानी) शाम के समय छिड़कें।",
        ],
        chemicalTreatment: [
          "ट्राइसाइक्लाजोल 75% WP (0.6 ग्राम प्रति लीटर पानी / 120 ग्राम प्रति एकड़) छिड़काव करें।",
          "यूरिया की अतिरिक्त खुराक अभी रोक दें और पोटाश संतुलित रखें।",
        ],
        preventiveMeasures: [
          "खेत में लगातार गहरा पानी न भरें, हल्की सिंचाई अपनाएं।",
          "मेड़ों से खरपतवार साफ रखें।",
        ],
        nextBestActions: [
          "खेत में 5–10 पौधों की पत्तियां जांचें कि धब्बे बढ़ रहे हैं या नहीं।",
          "बिना बारिश वाले सुबह या शाम के समय छिड़काव करें।",
          "अगली यूरिया खुराक 25% कम करें।",
          "रासायनिक छिड़काव से पहले कृषि अधिकारी से मात्रा की पुष्टि करें।",
        ],
        recommendedPesticideId: "tricyclazole-75",
        harvestTiming: {
          recommendation: `${district.name} मंडी में सूखे व साफ धान को 1–2 महीने रोककर बेचने पर +10% से +14% बेहतर भाव मिलने की संभावना है।`,
          sellNowPriceRange: "₹2,180 – ₹2,320 / क्विंटल",
          wait1To3MonthsPriceRange: "₹2,420 – ₹2,600 / क्विंटल",
          weatherRiskWarning:
            "कटाई के समय बारिश से नमी 17% से अधिक होने पर भाव घट सकता है; तिरपाल तैयार रखें।",
          priceTrend: [
            { month: "अभी", pricePerQuintal: 2240 },
            { month: "+1 माह", pricePerQuintal: 2350 },
            { month: "+2 माह", pricePerQuintal: 2480 },
            { month: "+3 माह", pricePerQuintal: 2540 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "उड़द या मूंग (दलहनी फसल)",
          nutrientRestoration: "दलहनी जड़ों में राइजोबियम जीवाणु मिट्टी में प्राकृतिक नाइट्रोजन बढ़ाते हैं।",
          moistureBenefit: "धान की बची हुई नमी से कम सिंचाई में अच्छी पैदावार मिलती है।",
          sowingWindow: "धान कटाई के 10 दिन के भीतर बुवाई करें।",
        },
        summaryForSpeech: `आपके धान की फसल में पत्ती ब्लास्ट के लक्षण दिख रहे हैं। अभी अतिरिक्त यूरिया रोकें और ट्राइसाइक्लाजोल 0.6 ग्राम प्रति लीटर या जैविक स्यूडोमोनास का छिड़काव करें। धान के बाद मूंग या उड़द लगाने से मिट्टी की ताकत बढ़ेगी।`,
        isDemoFallback: true,
      },
      tomato: {
        crop: "टमाटर (Tomato)",
        diseaseName: "अर्ली ब्लाइट / अगेती झुलसा रोग",
        confidence: 84,
        severity: "Moderate",
        symptoms: ["निचली पत्तियों पर गोल भूरे छल्लेदार धब्बे", "पत्तियों का पीला पड़कर सूखना"],
        organicTreatment: [
          "ट्राइकोडर्मा विरिडे 5 ग्राम/लीटर जड़ों के पास डालें और नीम तेल (3 मिली/लीटर) छिड़कें।",
        ],
        chemicalTreatment: ["मैंकोजेब 75% WP (2.5 ग्राम प्रति लीटर पानी) का छिड़काव करें।"],
        preventiveMeasures: ["संक्रमित निचली पत्तियां हटाकर खेत से दूर नष्ट करें।"],
        nextBestActions: [
          "पीली व रोगग्रस्त निचली पत्तियां तुरंत हटाएं।",
          "शाम के समय मैंकोजेब या नीम तेल का छिड़काव करें।",
          "पत्तियों पर पानी न डालें, जड़ों के पास सिंचाई करें।",
        ],
        recommendedPesticideId: "mancozeb-75",
        harvestTiming: {
          recommendation: "टमाटर जल्दी खराब होता है, इसलिए 75–80% लाल होने पर तोड़कर नजदीकी मंडी में बेचें।",
          sellNowPriceRange: "₹1,650 – ₹2,100 / क्विंटल",
          wait1To3MonthsPriceRange: "₹1,900 – ₹2,450 / क्विंटल (अगली तुड़ाई)",
          weatherRiskWarning: "तेज बारिश में फल फटने का खतरा रहता है; तुड़ाई के बाद छाया में छंटाई करें।",
          priceTrend: [
            { month: "अभी", pricePerQuintal: 1850 },
            { month: "+1 माह", pricePerQuintal: 2050 },
            { month: "+2 माह", pricePerQuintal: 2220 },
            { month: "+3 माह", pricePerQuintal: 2150 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "मक्का या मूंगफली",
          nutrientRestoration: "फसल चक्र बदलने से मिट्टी में फफूंद रोगों की श्रृंखला टूटती है।",
          moistureBenefit: "मिट्टी की संरचना और जल धारण क्षमता बेहतर होती है।",
          sowingWindow: "टमाटर के बाद 2 सप्ताह खेत सुखाकर बुवाई करें।",
        },
        summaryForSpeech: `टमाटर में अगेती झुलसा के लक्षण हैं। निचली खराब पत्तियां हटाकर 2.5 ग्राम मैंकोजेब प्रति लीटर पानी का छिड़काव करें। अगली फसल में मक्का या मूंगफली लगाएं।`,
        isDemoFallback: true,
      },
      cotton: {
        crop: "कपास (Cotton)",
        diseaseName: "सफेद मक्खी व रस चूसक कीट प्रकोप",
        confidence: 83,
        severity: "Moderate",
        symptoms: ["पत्तियों का ऊपर-नीचे मुड़ना", "पत्तियों के नीचे सफेद मक्खी व हरा तेला"],
        organicTreatment: ["प्रति एकड़ 8–10 पीले चिपचिपे ट्रैप लगाएं और नीम तेल (3 मिली/लीटर) छिड़कें।"],
        chemicalTreatment: ["इमिडाक्लोप्रिड 17.8% SL (0.5 मिली प्रति लीटर पानी) छिड़कें।"],
        preventiveMeasures: ["अधिक नाइट्रोजन खाद न डालें।"],
        nextBestActions: [
          "पत्तियों के निचले हिस्से की जांच करें।",
          "खेत में पीले चिपचिपे कार्ड लगाएं।",
          "शुरुआत में नीम तेल और अधिक प्रकोप पर इमिडाक्लोप्रिड उपयोग करें।",
        ],
        recommendedPesticideId: "imidacloprid-17",
        harvestTiming: {
          recommendation:
            "सूखे मौसम में खिले टिंडों की चुनाई कर साफ गोदाम में 1–2 माह रखने से बेहतर दाम मिल सकता है।",
          sellNowPriceRange: "₹6,750 – ₹7,100 / क्विंटल",
          wait1To3MonthsPriceRange: "₹7,200 – ₹7,650 / क्विंटल",
          weatherRiskWarning: "नमी से रुई की गुणवत्ता खराब हो सकती है, सूखे स्थान पर भंडारण करें।",
          priceTrend: [
            { month: "अभी", pricePerQuintal: 6900 },
            { month: "+1 माह", pricePerQuintal: 7150 },
            { month: "+2 माह", pricePerQuintal: 7380 },
            { month: "+3 माह", pricePerQuintal: 7500 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "चना या मूंग (दलहन)",
          nutrientRestoration: "कपास की गहरी जड़ों के बाद दलहन मिट्टी में नाइट्रोजन वापस लाती है।",
          moistureBenefit: "कम पानी में मिट्टी की उर्वरता बढ़ाती है।",
          sowingWindow: "कपास समाप्ति के बाद अगले सीजन की शुरुआत में।",
        },
        summaryForSpeech: `कपास में रस चूसक कीट का असर है। पीले चिपचिपे ट्रैप लगाएं और नीम तेल या इमिडाक्लोप्रिड 0.5 मिली प्रति लीटर पानी में छिड़कें।`,
        isDemoFallback: true,
      },
      maize: {
        crop: "मक्का (Maize)",
        diseaseName: "फॉल आर्मीवर्म (सुंडी कीट) प्रकोप",
        confidence: 87,
        severity: "High",
        symptoms: ["मक्का के गोभ में पत्तियों पर छेद", "गोभ के अंदर बुरादे जैसा मल"],
        organicTreatment: ["ब्यूवेरिया बैसियाना (5 ग्राम/लीटर) शाम को गोभ में छिड़कें।"],
        chemicalTreatment: ["इमामेक्टिन बेंजोएट 5% SG (0.4 ग्राम प्रति लीटर पानी) गोभ में छिड़कें।"],
        preventiveMeasures: ["प्रति एकड़ 4–5 फेरोमोन ट्रैप लगाएं।"],
        nextBestActions: [
          "10% से अधिक पौधों में नुकसान हो तो तुरंत उपचार करें।",
          "दवा सीधे पौधे के केंद्रीय गोभ में डालें।",
          "केवल शाम के समय छिड़काव करें।",
        ],
        recommendedPesticideId: "emamectin-benzoate",
        harvestTiming: {
          recommendation: "दाने सख्त होने और नमी 18% से कम होने पर कटाई कर सुखाकर बेचें।",
          sellNowPriceRange: "₹2,050 – ₹2,220 / क्विंटल",
          wait1To3MonthsPriceRange: "₹2,280 – ₹2,460 / क्विंटल",
          weatherRiskWarning: "गीले दाने रखने पर फफूंद लग सकती है, अच्छी तरह सुखाएं।",
          priceTrend: [
            { month: "अभी", pricePerQuintal: 2120 },
            { month: "+1 माह", pricePerQuintal: 2240 },
            { month: "+2 माह", pricePerQuintal: 2350 },
            { month: "+3 माह", pricePerQuintal: 2420 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "मूंगफली या अरहर / उड़द",
          nutrientRestoration: "मक्का द्वारा उपयोग की गई नाइट्रोजन की भरपाई दलहन से होती है।",
          moistureBenefit: "मिट्टी में जैविक कार्बन बढ़ता है।",
          sowingWindow: "मक्का कटाई के तुरंत बाद खेत तैयार कर बुवाई करें।",
        },
        summaryForSpeech: `मक्का में फॉल आर्मीवर्म सुंडी के लक्षण हैं। 0.4 ग्राम इमामेक्टिन बेंजोएट प्रति लीटर पानी में मिलाकर सीधे गोभ में छिड़काव करें।`,
        isDemoFallback: true,
      },
      groundnut: {
        crop: "मूंगफली (Groundnut)",
        diseaseName: "टिक्का पत्ती धब्बा रोग",
        confidence: 85,
        severity: "Moderate",
        symptoms: ["पत्तियों पर गहरे भूरे धब्बे और चारों ओर पीला घेरा"],
        organicTreatment: ["नीम + करंज तेल (3 मिली/लीटर) और ट्राइकोडर्मा का उपयोग करें।"],
        chemicalTreatment: ["मैंकोजेब 75% WP (2.5 ग्राम/लीटर) या प्रोपिकोनाजोल (1 मिली/लीटर) छिड़कें।"],
        preventiveMeasures: ["फसल अवशेषों को खेत से साफ रखें।"],
        nextBestActions: [
          "सुबह पत्तियों के धब्बों की जांच करें।",
          "मैंकोजेब का छिड़काव कर 10 दिन बाद पुनः निरीक्षण करें।",
          "फली भरते समय पोटाश की कमी न होने दें।",
        ],
        recommendedPesticideId: "mancozeb-75",
        harvestTiming: {
          recommendation: "छिलके के अंदर काला रंग आने पर खुदाई करें और पूरी तरह सुखाकर बेचें।",
          sellNowPriceRange: "₹6,100 – ₹6,450 / क्विंटल",
          wait1To3MonthsPriceRange: "₹6,550 – ₹6,950 / क्विंटल",
          weatherRiskWarning: "गीली मूंगफली रखने से फफूंद (एफ्लाटॉक्सिन) का खतरा रहता है।",
          priceTrend: [
            { month: "अभी", pricePerQuintal: 6250 },
            { month: "+1 माह", pricePerQuintal: 6480 },
            { month: "+2 माह", pricePerQuintal: 6720 },
            { month: "+3 माह", pricePerQuintal: 6880 },
          ],
        },
        cropRotation: {
          recommendedNextCrop: "ज्वार / बाजरा या धान",
          nutrientRestoration: "मूंगफली से बनी नाइट्रोजन का अगली अनाज फसल पूरा लाभ लेती है।",
          moistureBenefit: "अगली फसल में खाद की लागत कम होती है।",
          sowingWindow: "मूंगफली खुदाई के बाद अगले सीजन में।",
        },
        summaryForSpeech: `मूंगफली में टिक्का पत्ती धब्बा रोग के संकेत हैं। 2.5 ग्राम मैंकोजेब प्रति लीटर पानी का छिड़काव करें और खुदाई के बाद फलियों को अच्छी तरह सुखाकर बेचें।`,
        isDemoFallback: true,
      },
    };
    return byCrop[scenario];
  }

  const byCropEn: Record<CropScenario, DecisionReport> = {
    rice: {
      crop: "Rice (Paddy)",
      diseaseName: hasImage
        ? "Rice Leaf Blast (Visual Symptom Assessment)"
        : "Rice Leaf Blast & Nutrient Stress",
      confidence: hasImage ? 86 : 79,
      severity: "Moderate",
      symptoms: [
        "Spindle or diamond-shaped grey-brown spots on leaves",
        "Yellow halo around lesions visible on upper leaves",
        "Spots merging together under humid morning dew",
      ],
      organicTreatment: [
        "Spray KisanBio Pseudomonas Fluorescens at 5 g per 1 Liter of water.",
        "Apply Neem Kavach 1500 PPM (3 ml per 1 Liter of water) during late afternoon.",
      ],
      chemicalTreatment: [
        "Spray Tricyclazole 75% WP at 0.6 g per 1 Liter of water (120 g per acre).",
        "Hold extra nitrogen/urea top-dressing until leaf lesions dry up.",
      ],
      preventiveMeasures: [
        "Avoid continuous deep water stagnation; adopt alternate wetting and drying.",
        "Keep field bunds free of host weeds.",
      ],
      nextBestActions: [
        "Inspect 10 plants across your field to check if spots are spreading to the neck.",
        "Spray in calm, dry morning or evening hours when no rain is expected for 6 hours.",
        "Reduce the next urea split by 25% and maintain balanced potash.",
        "Confirm label dosage with your local agriculture extension officer before spraying.",
      ],
      recommendedPesticideId: "tricyclazole-75",
      harvestTiming: {
        recommendation: `In ${district.name} mandis, drying paddy to <14% moisture and holding 1–2 months often yields +10% to +14% higher realization than immediate harvest sales.`,
        sellNowPriceRange: "₹2,180 – ₹2,320 / quintal",
        wait1To3MonthsPriceRange: "₹2,420 – ₹2,600 / quintal",
        weatherRiskWarning:
          "Unseasonal rain near harvest raises grain moisture above 17%, causing mandi deductions — keep tarpaulins ready.",
        priceTrend: [
          { month: "Now", pricePerQuintal: 2240 },
          { month: "Month 1", pricePerQuintal: 2350 },
          { month: "Month 2", pricePerQuintal: 2480 },
          { month: "Month 3", pricePerQuintal: 2540 },
        ],
      },
      cropRotation: {
        recommendedNextCrop: "Black Gram / Green Gram (Pulses)",
        nutrientRestoration:
          "Pulse root nodules host Rhizobium bacteria that naturally fix atmospheric nitrogen back into paddy soil.",
        moistureBenefit:
          "Grows well on residual soil moisture after paddy harvest with minimal extra irrigation.",
        sowingWindow: "Sow within 7–10 days after paddy harvest.",
      },
      summaryForSpeech: `Your paddy crop shows signs of Rice Leaf Blast. Pause extra nitrogen fertilizer and spray Tricyclazole at 0.6 grams per liter of water, or use organic Pseudomonas spray. Holding dry grain for 1 to 2 months can improve your mandi price, and planting Black Gram or Green Gram next season will restore soil nitrogen.`,
      isDemoFallback: true,
    },
    tomato: {
      crop: "Tomato",
      diseaseName: "Early Blight (Target Leaf Spot)",
      confidence: 84,
      severity: "Moderate",
      symptoms: [
        "Concentric dark brown rings on older lower leaves",
        "Yellowing halo spreading around older leaf spots",
      ],
      organicTreatment: [
        "Drench root zone with Trichoderma viride (5 g per 1 Liter water).",
        "Spray Neem Kavach 1500 PPM (3 ml per 1 Liter water) every 7 days.",
      ],
      chemicalTreatment: [
        "Spray Mancozeb 75% WP at 2.5 g per 1 Liter of water.",
        "If water-soaked bacterial specks appear, switch to Copper Oxychloride (2.5 g/L).",
      ],
      preventiveMeasures: [
        "Prune heavily infected bottom leaves and remove them from the plot.",
        "Irrigate at the root zone (drip/furrow) instead of wetting foliage.",
      ],
      nextBestActions: [
        "Remove and bag infected lower leaves safely away from healthy rows.",
        "Apply Mancozeb or Neem spray in cool evening hours.",
        "Ensure good spacing and air movement between staked plants.",
      ],
      recommendedPesticideId: "mancozeb-75",
      harvestTiming: {
        recommendation:
          "Tomatoes are perishable — pick at 75–80% breaker/red stage and sell promptly in local mandi grades.",
        sellNowPriceRange: "₹1,650 – ₹2,100 / quintal",
        wait1To3MonthsPriceRange: "₹1,900 – ₹2,450 / quintal (subsequent pickings)",
        weatherRiskWarning:
          "Heavy rain after dry spells causes fruit cracking; harvest slightly early before rain fronts.",
        priceTrend: [
          { month: "Now", pricePerQuintal: 1850 },
          { month: "Month 1", pricePerQuintal: 2050 },
          { month: "Month 2", pricePerQuintal: 2220 },
          { month: "Month 3", pricePerQuintal: 2150 },
        ],
      },
      cropRotation: {
        recommendedNextCrop: "Maize or Groundnut",
        nutrientRestoration:
          "Rotating out of Solanaceous crops breaks soil-borne fungal and wilt cycles.",
        moistureBenefit:
          "Deep-shallow root alternation improves soil aeration and water infiltration.",
        sowingWindow: "Solarize soil for 2 weeks after tomato harvest before sowing.",
      },
      summaryForSpeech: `Your tomato crop shows Early Blight symptoms. Prune the affected lower leaves and spray Mancozeb at 2.5 grams per liter of water, or start with Neem Kavach. Harvest ripe tomatoes promptly and rotate with Maize or Groundnut next season.`,
      isDemoFallback: true,
    },
    cotton: {
      crop: "Cotton",
      diseaseName: "Whitefly & Sucking Pest Pressure",
      confidence: 83,
      severity: "Moderate",
      symptoms: [
        "Upward or downward curling of young leaves",
        "Tiny whiteflies and honeydew stickiness on leaf undersides",
      ],
      organicTreatment: [
        "Install 8–10 yellow sticky traps per acre.",
        "Spray Neem Kavach 1500 PPM (3 ml per 1 Liter water) on leaf undersides.",
      ],
      chemicalTreatment: [
        "If threshold exceeds 6 whiteflies/leaf, spray Imidacloprid 17.8% SL (0.5 ml per 1 Liter water).",
      ],
      preventiveMeasures: [
        "Avoid excess nitrogen fertilizer which attracts soft-bodied sucking pests.",
      ],
      nextBestActions: [
        "Check leaf undersides early morning across 10 plants.",
        "Place yellow sticky traps at canopy height.",
        "Start with Neem spray and escalate only if threshold is crossed.",
      ],
      recommendedPesticideId: "imidacloprid-17",
      harvestTiming: {
        recommendation:
          "Pick fully opened dry bolls in clear weather and store clean-grade kapas 1–2 months for firmer mill demand.",
        sellNowPriceRange: "₹6,750 – ₹7,100 / quintal",
        wait1To3MonthsPriceRange: "₹7,200 – ₹7,650 / quintal",
        weatherRiskWarning:
          "Moisture stains cotton lint and cuts grade price — store only in dry, ventilated sheds.",
        priceTrend: [
          { month: "Now", pricePerQuintal: 6900 },
          { month: "Month 1", pricePerQuintal: 7150 },
          { month: "Month 2", pricePerQuintal: 7380 },
          { month: "Month 3", pricePerQuintal: 7500 },
        ],
      },
      cropRotation: {
        recommendedNextCrop: "Pulses (Green Gram / Chickpea) or Soybean",
        nutrientRestoration: "Restores topsoil nitrogen depleted by deep-rooted cotton.",
        moistureBenefit: "Requires less irrigation while rebuilding organic soil cover.",
        sowingWindow: "After final cotton picking and stalk clearing.",
      },
      summaryForSpeech: `Cotton leaves show sucking pest pressure from whiteflies or jassids. Set up yellow sticky traps and spray Neem Kavach or Imidacloprid at 0.5 ml per liter on leaf undersides. Storing dry kapas for 1 to 2 months may fetch higher rates.`,
      isDemoFallback: true,
    },
    maize: {
      crop: "Maize",
      diseaseName: "Fall Armyworm Whorl Damage",
      confidence: 87,
      severity: "High",
      symptoms: [
        "Ragged window-pane holes in emerging whorl leaves",
        "Sawdust-like frass inside the central maize whorl",
      ],
      organicTreatment: [
        "Spray GreenGuard Beauveria Bassiana (5 g per 1 Liter water) into the whorl during evening.",
      ],
      chemicalTreatment: [
        "Spray Emamectin Benzoate 5% SG (0.4 g per 1 Liter water) directly into the central whorl.",
      ],
      preventiveMeasures: ["Install 4–5 pheromone traps per acre for early moth monitoring."],
      nextBestActions: [
        "Treat immediately if more than 10% of whorls show fresh feeding.",
        "Aim sprayer nozzle directly into the central leaf whorl.",
        "Spray during late afternoon when larvae become active.",
      ],
      recommendedPesticideId: "emamectin-benzoate",
      harvestTiming: {
        recommendation:
          "Harvest when husks dry and grain moisture drops below 18%, then sun-dry before mandi sale.",
        sellNowPriceRange: "₹2,050 – ₹2,220 / quintal",
        wait1To3MonthsPriceRange: "₹2,280 – ₹2,460 / quintal",
        weatherRiskWarning:
          "Damp grain develops storage mold; dry cobs thoroughly before shelling.",
        priceTrend: [
          { month: "Now", pricePerQuintal: 2120 },
          { month: "Month 1", pricePerQuintal: 2240 },
          { month: "Month 2", pricePerQuintal: 2350 },
          { month: "Month 3", pricePerQuintal: 2420 },
        ],
      },
      cropRotation: {
        recommendedNextCrop: "Groundnut or Red/Black Gram",
        nutrientRestoration: "Replaces nitrogen heavily consumed by maize.",
        moistureBenefit: "Adds organic root biomass and balances soil structure.",
        sowingWindow: "Prepare seedbed right after maize stover clearing.",
      },
      summaryForSpeech: `Your maize crop shows Fall Armyworm whorl damage. Spray Emamectin Benzoate at 0.4 grams per liter or organic Beauveria Bassiana directly into the central whorl in the evening. Follow maize with Groundnut or Pulses next season.`,
      isDemoFallback: true,
    },
    groundnut: {
      crop: "Groundnut",
      diseaseName: "Tikka Leaf Spot (Cercospora)",
      confidence: 85,
      severity: "Moderate",
      symptoms: [
        "Circular dark brown spots with bright yellow halo on leaves",
        "Premature leaf drop reducing pod filling",
      ],
      organicTreatment: [
        "Spray Jaivik Raksha Neem + Pongamia Oil (3 ml/L) and soil-apply Trichoderma.",
      ],
      chemicalTreatment: ["Spray Mancozeb 75% WP (2.5 g/L) or Propiconazole 25% EC (1 ml/L)."],
      preventiveMeasures: ["Remove volunteer groundnut plants and crop debris after harvest."],
      nextBestActions: [
        "Check lower leaves after humid nights for expanding brown spots.",
        "Spray Mancozeb thoroughly across foliage.",
        "Ensure adequate calcium/gypsum during pegging if pods are forming.",
      ],
      recommendedPesticideId: "mancozeb-75",
      harvestTiming: {
        recommendation:
          "Dig when inner pod shells darken (~75% maturity) and sun-dry pods to <9% moisture.",
        sellNowPriceRange: "₹6,100 – ₹6,450 / quintal",
        wait1To3MonthsPriceRange: "₹6,550 – ₹6,950 / quintal",
        weatherRiskWarning:
          "Storing damp pods risks aflatoxin mold; dry completely before bagging.",
        priceTrend: [
          { month: "Now", pricePerQuintal: 6250 },
          { month: "Month 1", pricePerQuintal: 6480 },
          { month: "Month 2", pricePerQuintal: 6720 },
          { month: "Month 3", pricePerQuintal: 6880 },
        ],
      },
      cropRotation: {
        recommendedNextCrop: "Pearl Millet (Bajra) / Sorghum or Rice",
        nutrientRestoration:
          "Cereal crops efficiently utilize the residual nitrogen left by groundnut nodules.",
        moistureBenefit: "Reduces fertilizer cost for the following cereal crop.",
        sowingWindow: "Next Kharif or Rabi onset after pod harvest.",
      },
      summaryForSpeech: `Groundnut leaves indicate Tikka Leaf Spot. Spray Mancozeb at 2.5 grams per liter of water and dry pods completely before storage or sale. Rotating with Millet or Paddy next season maximizes soil nitrogen.`,
      isDemoFallback: true,
    },
  };

  return byCropEn[scenario];
}

export function buildDecisionPrompt(
  language: Language,
  profile?: FarmProfile,
  weatherSummary?: string,
): string {
  const catalogIds = pesticideCatalog
    .map((p) => `${p.id} (${p.name} — ${p.targetDisease})`)
    .join("; ");
  const district = profile ? getDistrictById(profile.districtId).name : "Guntur";
  return `You are Jay Kisan AI, an expert Indian agronomy and mandi market advisor.
Respond ONLY with a valid JSON object matching this exact structure, with ALL descriptive text written clearly and simply in ${language}:
{
  "crop": string,
  "diseaseName": string,
  "confidence": number (0-100),
  "severity": "Low" | "Moderate" | "High",
  "symptoms": string[] (2-4 items),
  "organicTreatment": string[] (1-3 items),
  "chemicalTreatment": string[] (1-3 items, safe standard Indian recommendations with extension officer reminder),
  "preventiveMeasures": string[] (2-3 items),
  "nextBestActions": string[] (3-4 simple numbered-style action steps),
  "recommendedPesticideId": one exact id from [${catalogIds}],
  "harvestTiming": {
    "recommendation": string,
    "sellNowPriceRange": string (in ₹/quintal),
    "wait1To3MonthsPriceRange": string (in ₹/quintal),
    "weatherRiskWarning": string,
    "priceTrend": [{ "month": string, "pricePerQuintal": number }, ...4 points]
  },
  "cropRotation": {
    "recommendedNextCrop": string,
    "nutrientRestoration": string,
    "moistureBenefit": string,
    "sowingWindow": string
  },
  "summaryForSpeech": string (3-4 natural spoken sentences in ${language} summarizing diagnosis, treatment, harvest timing, and next crop)
}
Farmer Context:
- District: ${district}
- Soil: ${profile?.soilType ?? "Alluvial"}, Irrigation: ${profile?.irrigationType ?? "Irrigated"}
- Current Crop: ${profile?.currentCrop ?? "Rice (Paddy)"}, Previous Crop: ${profile?.previousCrop ?? "Pulses"}
- Weather & Soil Moisture: ${weatherSummary ?? "Not provided"}
Safety: Image assessment is an observation of visible symptoms, not a confirmed lab diagnosis. Do not recommend banned chemicals.`;
}

export function toGeminiParts(message: FarmMessage) {
  return message.parts.map((part) => {
    if (part.type === "text") return { text: part.text };
    const match = part.url.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return { text: "[Image attachment]" };
    return {
      inline_data: {
        mime_type: match[1],
        data: match[2],
      },
    };
  });
}

export function parseDecisionJson(rawText: string): DecisionReport | null {
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned);
    const valid = decisionReportSchema.safeParse(parsed);
    if (!valid.success) return null;
    return valid.data;
  } catch {
    return null;
  }
}
