import type { Language } from "./agri-shared";

export type UiCopy = {
  tagline: string;
  newChat: string;
  historyTitle: string;
  noHistory: string;
  clearHistory: string;
  navDashboard: string;
  navPesticides: string;
  navProfile: string;
  scanTitle: string;
  scanSubtitle: string;
  takePhoto: string;
  liveCamera: string;
  uploadGallery: string;
  captureNow: string;
  cancelCamera: string;
  retakePhoto: string;
  analyzeCrop: string;
  analyzing: string;
  searchPlaceholder: string;
  askBtn: string;
  listening: string;
  tapMicToSpeak: string;
  quickPromptsTitle: string;
  quickPrompts: string[];
  weatherCardTitle: string;
  soilCardTitle: string;
  rainAlertHigh: string;
  rainAlertLow: string;
  soilDry: string;
  soilOptimal: string;
  soilWet: string;
  listenAdvice: string;
  stopListening: string;
  diseaseSectionTitle: string;
  confidenceLabel: string;
  symptomsLabel: string;
  organicLabel: string;
  chemicalLabel: string;
  preventiveLabel: string;
  nextBestActionsLabel: string;
  recommendedPesticideTitle: string;
  viewAndBuy: string;
  harvestSectionTitle: string;
  sellAtMaturity: string;
  wait1To3Months: string;
  weatherRiskLabel: string;
  priceTrendLabel: string;
  rotationSectionTitle: string;
  recommendedNextCrop: string;
  nutrientLabel: string;
  moistureLabel: string;
  sowingWindowLabel: string;
  demoNotice: string;
  pesticidesTitle: string;
  pesticidesSubtitle: string;
  pesticidesSearchPlaceholder: string;
  showAllProducts: string;
  showingTopMatches: string;
  targetCropLabel: string;
  bioBadge: string;
  chemicalBadge: string;
  activeIngredientLabel: string;
  targetDiseaseLabel: string;
  dosageLabel: string;
  safetyLabel: string;
  waitingPeriodLabel: string;
  quantityLabel: string;
  buyNow: string;
  orderConfirmedTitle: string;
  orderConfirmedDesc: string;
  placeAnotherOrder: string;
  profileTitle: string;
  profileSubtitle: string;
  farmerNameLabel: string;
  farmerNamePlaceholder: string;
  preferredLanguageLabel: string;
  districtLabel: string;
  villageLabel: string;
  villagePlaceholder: string;
  soilTypeLabel: string;
  irrigationTypeLabel: string;
  currentCropLabel: string;
  previousCropLabel: string;
  saveProfile: string;
  profileSavedToast: string;
  profileRequiredNotice: string;
  profileRequiredBanner: string;
  profileValidationError: string;
  completeProfileToScan: string;
};

const enCopy: UiCopy = {
  tagline: "From Seed to Harvest, Every Decision Smarter",
  newChat: "New Chat",
  historyTitle: "Scan & Chat History",
  noHistory: "No scans or questions yet. Scan a crop or ask a question to begin.",
  clearHistory: "Clear history",
  navDashboard: "Dashboard",
  navPesticides: "Pesticides",
  navProfile: "Profile",
  scanTitle: "Scan Your Crop",
  scanSubtitle: "Take a photo of leaves, stems, or pests for instant diagnosis",
  takePhoto: "Camera Photo",
  liveCamera: "Live Camera",
  uploadGallery: "Upload Photo",
  captureNow: "Capture Photo",
  cancelCamera: "Close",
  retakePhoto: "Change Photo",
  analyzeCrop: "Analyze Crop",
  analyzing: "Checking your crop & market...",
  searchPlaceholder: "Ask about crop disease, price, or next crop...",
  askBtn: "Ask AI",
  listening: "Listening... speak now",
  tapMicToSpeak: "Tap mic to speak",
  quickPromptsTitle: "Quick farmer questions",
  quickPrompts: [
    "Brown diamond spots on my rice leaves",
    "Best time to harvest and sell tomato?",
    "What should I grow after paddy?",
  ],
  weatherCardTitle: "Live Weather",
  soilCardTitle: "Regional Soil Moisture",
  rainAlertHigh: "7-Day Rain Alert: Rain likely",
  rainAlertLow: "7-Day Rain Alert: Dry / Low rain",
  soilDry: "Dry — Plan irrigation soon",
  soilOptimal: "Optimal — Good for root growth",
  soilWet: "Moist — Hold off watering",
  listenAdvice: "Listen to Advice",
  stopListening: "Stop Audio",
  diseaseSectionTitle: "Disease & Next Best Action",
  confidenceLabel: "Confidence",
  symptomsLabel: "Visible Symptoms",
  organicLabel: "Organic Options",
  chemicalLabel: "Chemical Options",
  preventiveLabel: "Preventive Care",
  nextBestActionsLabel: "Next Best Actions",
  recommendedPesticideTitle: "Recommended Crop Protection",
  viewAndBuy: "View & Buy",
  harvestSectionTitle: "Harvest Timing & Price Forecast",
  sellAtMaturity: "Sell at Maturity",
  wait1To3Months: "Store & Wait (1–3 Months)",
  weatherRiskLabel: "Weather Risk",
  priceTrendLabel: "Projected Mandi Trend (₹/Quintal)",
  rotationSectionTitle: "Next-Season Crop Rotation",
  recommendedNextCrop: "Recommended Next Crop",
  nutrientLabel: "Soil Nutrient Restoration",
  moistureLabel: "Moisture & Root Benefit",
  sowingWindowLabel: "Best Sowing Window",
  demoNotice:
    "Showing smart offline agronomy guidance. Set GEMINI_API_KEY for live Gemini 2.5 Flash vision.",
  pesticidesTitle: "Crop Protection & Pesticides",
  pesticidesSubtitle: "Search or speak your crop problem to find exact dosage and safe treatments",
  pesticidesSearchPlaceholder: "e.g., Best pesticide for rice leaf blast",
  showAllProducts: "Show all products",
  showingTopMatches: "Top matching products for your search",
  targetCropLabel: "For",
  bioBadge: "Bio / Organic",
  chemicalBadge: "Chemical",
  activeIngredientLabel: "Active Ingredient",
  targetDiseaseLabel: "Target Disease / Pest",
  dosageLabel: "Dosage & Mixing Instructions",
  safetyLabel: "Safety Precautions",
  waitingPeriodLabel: "Harvest Waiting Period",
  quantityLabel: "Quantity",
  buyNow: "Buy Now / Place Order",
  orderConfirmedTitle: "Order Placed Successfully!",
  orderConfirmedDesc: "Your crop protection order is confirmed and ready for dispatch.",
  placeAnotherOrder: "Continue Browsing",
  profileTitle: "My Farm Profile",
  profileSubtitle:
    "Personalize weather, soil moisture, crop prices, and AI advice in your language",
  farmerNameLabel: "Farmer Name",
  farmerNamePlaceholder: "e.g., Ramesh Reddy",
  preferredLanguageLabel: "Preferred Language",
  districtLabel: "District (AP & Telangana)",
  villageLabel: "Village / Mandal",
  villagePlaceholder: "e.g., Tenali",
  soilTypeLabel: "Soil Type",
  irrigationTypeLabel: "Irrigation Type",
  currentCropLabel: "Current Standing Crop",
  previousCropLabel: "Previous Crop",
  saveProfile: "Save Farm Profile",
  profileSavedToast: "Farm profile saved! Camera & crop scan unlocked.",
  profileRequiredNotice:
    "Please complete your Farm Profile first to unlock photo & camera scanning.",
  profileRequiredBanner:
    "Fill in all farm details (including Farmer Name and Village) and save to unlock crop photo scanning.",
  profileValidationError: "Please fill in your Farmer Name and Village / Mandal to continue.",
  completeProfileToScan: "Complete Profile to Unlock Camera",
};

const teCopy: UiCopy = {
  tagline: "విత్తనం నుండి పంట కోత వరకు, ప్రతి నిర్ణయం మరింత తెలివిగా",
  newChat: "కొత్త చాట్",
  historyTitle: "స్కాన్ & చాట్ చరిత్ర",
  noHistory: "ఇంకా స్కాన్లు లేదా ప్రశ్నలు లేవు. ప్రారంభించడానికి పంట ఫోటో తీయండి లేదా ప్రశ్న అడగండి.",
  clearHistory: "చరిత్రను క్లియర్ చేయండి",
  navDashboard: "డ్యాష్‌బోర్డ్",
  navPesticides: "పురుగుమందులు",
  navProfile: "ప్రొఫైల్",
  scanTitle: "మీ పంటను స్కాన్ చేయండి",
  scanSubtitle: "వ్యాధిని వెంటనే గుర్తించడానికి ఆకులు లేదా పంట ఫోటో తీయండి",
  takePhoto: "కెమెరా ఫోటో",
  liveCamera: "లైవ్ కెమెరా",
  uploadGallery: "గ్యాలరీ ఫోటో",
  captureNow: "ఫోటో తీయండి",
  cancelCamera: "మూసివేయండి",
  retakePhoto: "ఫోటో మార్చండి",
  analyzeCrop: "పంటను పరీక్షించండి",
  analyzing: "పంట మరియు మార్కెట్ వివరాలను చూస్తోంది...",
  searchPlaceholder: "పంట వ్యాధి, ధర లేదా తదుపరి పంట గురించి అడగండి...",
  askBtn: "అడగండి",
  listening: "వింటోంది... ఇప్పుడే మాట్లాడండి",
  tapMicToSpeak: "మాట్లాడటానికి మైక్ నొక్కండి",
  quickPromptsTitle: "రైతులకు తక్షణ ప్రశ్నలు",
  quickPrompts: [
    "వరి ఆకులపై గోధుమ రంగు మచ్చలు ఉన్నాయి",
    "టమాటా పంట ఎప్పుడు కోసి అమ్మితే మంచి ధర వస్తుంది?",
    "వరి తర్వాత ఏ పంట వేయడం మంచిది?",
  ],
  weatherCardTitle: "ప్రస్తుత వాతావరణం",
  soilCardTitle: "ప్రాంతీయ నేల తేమ",
  rainAlertHigh: "7 రోజుల వర్ష సూచన: వర్షం వచ్చే అవకాశం ఉంది",
  rainAlertLow: "7 రోజుల వర్ష సూచన: పొడి వాతావరణం",
  soilDry: "పొడిగా ఉంది — త్వరలో నీరు పెట్టండి",
  soilOptimal: "సరైన తేమ — వేర్ల ఎదుగుదలకు మంచిది",
  soilWet: "అధిక తేమ — ఇప్పుడు నీరు పెట్టవద్దు",
  listenAdvice: "సలహాను వినండి",
  stopListening: "ఆపండి",
  diseaseSectionTitle: "వ్యాధి నిర్ధారణ & తదుపరి చర్యలు",
  confidenceLabel: "నమ్మకం",
  symptomsLabel: "కనిపించే లక్షణాలు",
  organicLabel: "సేంద్రీయ పరిష్కారాలు",
  chemicalLabel: "రసాయన పరిష్కారాలు",
  preventiveLabel: "నివారణ చర్యలు",
  nextBestActionsLabel: "తక్షణ చేయవలసిన పనులు",
  recommendedPesticideTitle: "సిఫార్సు చేసిన పురుగుమందు",
  viewAndBuy: "చూడండి & కొనండి",
  harvestSectionTitle: "కోత సమయం & ధర అంచనా",
  sellAtMaturity: "కోత సమయంలో అమ్మకం",
  wait1To3Months: "1–3 నెలలు నిల్వ చేసి అమ్మకం",
  weatherRiskLabel: "వాతావరణ ప్రమాదం",
  priceTrendLabel: "మార్కెట్ ధర అంచనా (₹/క్వింటాల్)",
  rotationSectionTitle: "తదుపరి సీజన్ పంట మార్పిడి",
  recommendedNextCrop: "సిఫార్సు చేసిన తదుపరి పంట",
  nutrientLabel: "నేల పోషకాల పునరుద్ధరణ",
  moistureLabel: "నేల తేమ ప్రయోజనం",
  sowingWindowLabel: "విత్తే సరైన సమయం",
  demoNotice: "ఆఫ్‌లైన్ వ్యవసాయ సలహా చూపబడుతోంది. లైవ్ AI కోసం GEMINI_API_KEY సెట్ చేయండి.",
  pesticidesTitle: "పంట రక్షణ & పురుగుమందులు",
  pesticidesSubtitle: "సరైన మోతాదు మరియు సురక్షిత మందుల కోసం వెతకండి లేదా మాట్లాడండి",
  pesticidesSearchPlaceholder: "ఉదా: వరి అగ్గి తెగులుకు మంచి మందు",
  showAllProducts: "అన్ని మందులు చూపించు",
  showingTopMatches: "మీ ప్రశ్నకు సరిపోయే ముఖ్యమైన మందులు",
  targetCropLabel: "పంట",
  bioBadge: "సేంద్రీయ / బయో",
  chemicalBadge: "రసాయన",
  activeIngredientLabel: "ప్రధాన రసాయనం / పదార్థం",
  targetDiseaseLabel: "నియంత్రించే తెగులు / పురుగు",
  dosageLabel: "మోతాదు & కలిపే విధానం",
  safetyLabel: "భద్రతా జాగ్రత్తలు",
  waitingPeriodLabel: "పంట కోతకు ముందు వేచి ఉండే సమయం",
  quantityLabel: "పరిమాణం",
  buyNow: "ఇప్పుడే కొనండి / ఆర్డర్ చేయండి",
  orderConfirmedTitle: "ఆర్డర్ విజయవంతంగా పూర్తయింది!",
  orderConfirmedDesc: "మీ పంట రక్షణ మందు ఆర్డర్ నిర్ధారించబడింది.",
  placeAnotherOrder: "మరిన్ని చూడండి",
  profileTitle: "నా పొలం ప్రొఫైల్",
  profileSubtitle: "మీ జిల్లా వాతావరణం, నేల తేమ మరియు మీ భాషలో AI సలహాలను పొందండి",
  farmerNameLabel: "రైతు పేరు",
  farmerNamePlaceholder: "ఉదా: రమేష్ రెడ్డి",
  preferredLanguageLabel: "మీకు నచ్చిన భాష",
  districtLabel: "జిల్లా (ఆంధ్రప్రదేశ్ & తెలంగాణ)",
  villageLabel: "గ్రామం / మండలం",
  villagePlaceholder: "ఉదా: తెనాలి",
  soilTypeLabel: "నేల రకం",
  irrigationTypeLabel: "నీటి పారుదల రకం",
  currentCropLabel: "ప్రస్తుత పంట",
  previousCropLabel: "గత పంట",
  saveProfile: "ప్రొఫైల్ సేవ్ చేయండి",
  profileSavedToast: "ప్రొఫైల్ సేవ్ అయింది! కెమెరా మరియు ఫోటో స్కాన్ అన్‌లాక్ అయింది.",
  profileRequiredNotice: "ఫోటో మరియు కెమెరా యాక్సెస్ కోసం ముందుగా మీ పొలం ప్రొఫైల్ వివరాలను పూర్తి చేయండి.",
  profileRequiredBanner: "ఫోటో స్కాన్ అన్‌లాక్ చేయడానికి దయచేసి మీ పేరు మరియు గ్రామం వివరాలతో ప్రొఫైల్ పూర్తి చేసి సేవ్ చేయండి.",
  profileValidationError: "దయచేసి రైతు పేరు మరియు గ్రామం / మండలం నమోదు చేయండి.",
  completeProfileToScan: "కెమెరా కోసం ప్రొఫైల్ పూర్తి చేయండి",
};

const hiCopy: UiCopy = {
  tagline: "बीज से कटाई तक, हर फैसला समझदारी से",
  newChat: "नई चैट",
  historyTitle: "स्कैन और चैट इतिहास",
  noHistory: "अभी तक कोई स्कैन या सवाल नहीं है। शुरू करने के लिए फसल की फोटो लें या सवाल पूछें।",
  clearHistory: "इतिहास साफ करें",
  navDashboard: "डैशबोर्ड",
  navPesticides: "दवाइयां",
  navProfile: "प्रोफ़ाइल",
  scanTitle: "अपनी फसल स्कैन करें",
  scanSubtitle: "रोग की तुरंत पहचान के लिए पत्तियों या फसल की फोटो लें",
  takePhoto: "कैमरा फोटो",
  liveCamera: "लाइव कैमरा",
  uploadGallery: "गैलरी फोटो",
  captureNow: "फोटो खींचें",
  cancelCamera: "बंद करें",
  retakePhoto: "फोटो बदलें",
  analyzeCrop: "फसल की जांच करें",
  analyzing: "फसल और मंडी भाव की जांच हो रही है...",
  searchPlaceholder: "फसल रोग, मंडी भाव या अगली फसल के बारे में पूछें...",
  askBtn: "पूछें",
  listening: "सुन रहा हूँ... अब बोलें",
  tapMicToSpeak: "बोलने के लिए माइक दबाएं",
  quickPromptsTitle: "किसानों के आम सवाल",
  quickPrompts: [
    "धान की पत्तियों पर भूरे धब्बे आ गए हैं",
    "टमाटर कब तोड़कर बेचने पर अच्छा दाम मिलेगा?",
    "धान की कटाई के बाद कौन सी फसल लगाएं?",
  ],
  weatherCardTitle: "ताज़ा मौसम",
  soilCardTitle: "क्षेत्रीय मिट्टी की नमी",
  rainAlertHigh: "7-दिन बारिश अलर्ट: बारिश की संभावना",
  rainAlertLow: "7-दिन बारिश अलर्ट: मौसम शुष्क रहेगा",
  soilDry: "सूखी मिट्टी — जल्द सिंचाई करें",
  soilOptimal: "उत्तम नमी — जड़ों के विकास के लिए अच्छा",
  soilWet: "अधिक नमी — अभी सिंचाई न करें",
  listenAdvice: "सलाह सुनें",
  stopListening: "रोकें",
  diseaseSectionTitle: "रोग पहचान और अगला सही कदम",
  confidenceLabel: "सटीकता",
  symptomsLabel: "दिखने वाले लक्षण",
  organicLabel: "जैविक उपाय",
  chemicalLabel: "रासायनिक उपाय",
  preventiveLabel: "बचाव के तरीके",
  nextBestActionsLabel: "तुरंत करने योग्य काम",
  recommendedPesticideTitle: "सुझाई गई फसल सुरक्षा दवा",
  viewAndBuy: "देखें और खरीदें",
  harvestSectionTitle: "कटाई का समय और भाव अनुमान",
  sellAtMaturity: "कटाई पर बेचें",
  wait1To3Months: "1–3 महीने रोककर बेचें",
  weatherRiskLabel: "मौसम जोखिम",
  priceTrendLabel: "संभावित मंडी भाव (₹/क्विंटल)",
  rotationSectionTitle: "अगले सीजन का फसल चक्र",
  recommendedNextCrop: "अगली सुझाई गई फसल",
  nutrientLabel: "मिट्टी पोषक तत्व सुधार",
  moistureLabel: "नमी और मिट्टी लाभ",
  sowingWindowLabel: "बुवाई का सही समय",
  demoNotice: "ऑफ़लाइन कृषि सलाह दिखाई जा रही है। लाइव AI के लिए GEMINI_API_KEY सेट करें।",
  pesticidesTitle: "फसल सुरक्षा और कीटनाशक",
  pesticidesSubtitle: "सही मात्रा और सुरक्षित दवाई जानने के लिए लिखें या बोलकर खोजें",
  pesticidesSearchPlaceholder: "जैसे: धान के ब्लास्ट रोग के लिए सबसे अच्छी दवा",
  showAllProducts: "सभी दवाइयां दिखाएं",
  showingTopMatches: "आपकी खोज के लिए सबसे उपयुक्त दवाइयां",
  targetCropLabel: "फसल",
  bioBadge: "जैविक / बायो",
  chemicalBadge: "रासायनिक",
  activeIngredientLabel: "मुख्य तत्व",
  targetDiseaseLabel: "रोग / कीट नियंत्रण",
  dosageLabel: "मात्रा और मिलाने का तरीका",
  safetyLabel: "सुरक्षा सावधानियां",
  waitingPeriodLabel: "कटाई से पहले प्रतीक्षा अवधि",
  quantityLabel: "मात्रा",
  buyNow: "अभी खरीदें / ऑर्डर करें",
  orderConfirmedTitle: "ऑर्डर सफलतापूर्वक दर्ज हुआ!",
  orderConfirmedDesc: "आपकी फसल सुरक्षा दवाई का ऑर्डर कन्फर्म हो गया है।",
  placeAnotherOrder: "और उत्पाद देखें",
  profileTitle: "मेरी खेती प्रोफ़ाइल",
  profileSubtitle: "अपने जिले का मौसम, मिट्टी की नमी और अपनी भाषा में AI सलाह पाएं",
  farmerNameLabel: "किसान का नाम",
  farmerNamePlaceholder: "जैसे: रमेश रेड्डी",
  preferredLanguageLabel: "पसंदीदा भाषा",
  districtLabel: "जिला (आंध्र प्रदेश और तेलंगाना)",
  villageLabel: "गांव / मंडल",
  villagePlaceholder: "जैसे: तेनाली",
  soilTypeLabel: "मिट्टी का प्रकार",
  irrigationTypeLabel: "सिंचाई का तरीका",
  currentCropLabel: "वर्तमान खड़ी फसल",
  previousCropLabel: "पिछली फसल",
  saveProfile: "प्रोफ़ाइल सहेजें",
  profileSavedToast: "प्रोफ़ाइल सहेजी गई! कैमरा और फोटो स्कैन अनलॉक हो गया है।",
  profileRequiredNotice: "फोटो और कैमरा एक्सेस के लिए कृपया पहले अपनी खेती प्रोफ़ाइल पूरी करें।",
  profileRequiredBanner:
    "फसल फोटो स्कैन अनलॉक करने के लिए कृपया किसान का नाम और गांव सहित सभी विवरण भरें और सहेजें।",
  profileValidationError: "कृपया किसान का नाम और गांव / मंडल दर्ज करें।",
  completeProfileToScan: "कैमरा के लिए प्रोफ़ाइल पूरी करें",
};

export function getUiCopy(language: Language): UiCopy {
  if (language === "Telugu") return teCopy;
  if (language === "Hindi") return hiCopy;
  return enCopy;
}
