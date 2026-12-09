import { Language } from '@/types';

export const TRANSLATIONS: Record<
  Language,
  {
    brand: string;
    tagline: string;
    demoBadge: string;
    liveWeather: string;
    nav: {
      home: string;
      dashboard: string;
      findMandi: string;
      advisor: string;
      forecast: string;
      weather: string;
      calculator: string;
      marketplace: string;
      collective: string;
      orders: string;
      alerts: string;
      chat: string;
      settings: string;
    };
    dashboard: {
      welcome: string;
      subtitle: string;
      selectLocation: string;
      selectCrop: string;
      quantityLabel: string;
      currentPrice: string;
      bestMandi: string;
      expectedNet: string;
      priceTrend: string;
      weatherRisk: string;
      aiInsights: string;
      priceTrendChart: string;
      marketAlerts: string;
      quickActions: string;
      exploreMandis: string;
      askMandiAi: string;
      openCalculator: string;
      viewForecast: string;
    };
    chat: {
      title: string;
      subtitle: string;
      placeholder: string;
      send: string;
      thinking: string;
      suggestedTitle: string;
      prompts: string[];
    };
    common: {
      quintal: string;
      perQuintal: string;
      estimateDisclaimer: string;
      demoDataNotice: string;
      loading: string;
      save: string;
      search: string;
    };
  }
> = {
  en: {
    brand: 'MANDISETU',
    tagline: 'AI Agriculture & Market Intelligence',
    demoBadge: 'Demo Mode (AGMARKNET Reference)',
    liveWeather: 'Live Weather Feed',
    nav: {
      home: 'Landing Page',
      dashboard: 'Farmer Dashboard',
      findMandi: 'Find Best Mandi',
      advisor: 'AI Market Advisor',
      forecast: 'Market Forecast',
      weather: 'Weather Intelligence',
      calculator: 'Profit Calculator',
      marketplace: 'Buyer Marketplace',
      collective: 'Collective Selling',
      orders: 'My Orders',
      alerts: 'Price Alerts',
      chat: 'Mandi AI Chat',
      settings: 'Settings',
    },
    dashboard: {
      welcome: 'Namaste',
      subtitle: 'Real-time market intelligence, transport-adjusted profits, and weather advisories for your harvest.',
      selectLocation: 'Your Location',
      selectCrop: 'Selected Crop',
      quantityLabel: 'Harvest Qty (Qtl)',
      currentPrice: 'Current Crop Price',
      bestMandi: 'Best Recommended Mandi',
      expectedNet: 'Expected Net Earnings',
      priceTrend: '7-Day Market Trend',
      weatherRisk: 'Weather & Transit Risk',
      aiInsights: 'AI Market Insights',
      priceTrendChart: 'Historical & Estimated Modal Price Trend',
      marketAlerts: 'Active Price & Weather Alerts',
      quickActions: 'Quick Farmer Actions',
      exploreMandis: 'Compare All Mandis',
      askMandiAi: 'Ask Mandi AI',
      openCalculator: 'Calculate Net Profit',
      viewForecast: 'View Price Forecast',
    },
    chat: {
      title: 'Mandi AI Assistant',
      subtitle: 'Ask in English, Marathi, or Hindi — grounded in live mandi prices, transport costs & weather.',
      placeholder: 'Ask about mandi prices, net profit, weather risk, or best time to sell...',
      send: 'Send',
      thinking: 'Analyzing mandi prices & weather...',
      suggestedTitle: 'Try asking Mandi AI:',
      prompts: [
        'Where should I sell my onions for maximum net profit?',
        'Will tomato prices increase next week?',
        'माझा कांदा कुठे विकावा?',
        'Will rain affect my crop transportation this week?',
        'What is the best time to sell my wheat?',
        'मेरी सोयाबीन किस मंडी में बेचूं?',
      ],
    },
    common: {
      quintal: 'Quintal',
      perQuintal: '₹/Qtl',
      estimateDisclaimer: 'Statistical estimate based on historical data — not a guaranteed future price.',
      demoDataNotice: 'Demo Mode: Sample data shown clearly with source attribution.',
      loading: 'Loading...',
      save: 'Save',
      search: 'Search...',
    },
  },
  mr: {
    brand: 'मंडीसेतू (MANDISETU)',
    tagline: 'AI कृषी व बाजारभाव बुद्धिमत्ता',
    demoBadge: 'डेमो मोड (AGMARKNET संदर्भ)',
    liveWeather: 'थेट हवामान सेवा',
    nav: {
      home: 'मुख्य पृष्ठ',
      dashboard: 'शेतकरी डॅशबोर्ड',
      findMandi: 'सर्वोत्तम मंडी शोधा',
      advisor: 'AI बाजार सल्लागार',
      forecast: 'बाजारभाव अंदाज',
      weather: 'हवामान व जोखीम',
      calculator: 'निव्वळ नफा कॅल्क्युलेटर',
      marketplace: 'खरेदीदार बाजारपेठ',
      collective: 'सामूहिक विक्री गट',
      orders: 'माझ्या ऑर्डर्स',
      alerts: 'भाव अलर्ट्स',
      chat: 'मंडी AI चॅटबॉट',
      settings: 'सेटिंग्ज',
    },
    dashboard: {
      welcome: 'नमस्कार',
      subtitle: 'तुमच्या पिकासाठी अचूक मंडी भाव, वाहतूक खर्च वजा करून निव्वळ नफा आणि हवामान सल्ला.',
      selectLocation: 'तुमचे ठिकाण',
      selectCrop: 'निवडलेले पीक',
      quantityLabel: 'माल प्रमाण (क्विंटल)',
      currentPrice: 'सध्याचा मंडी भाव',
      bestMandi: 'सर्वोत्तम मंडी शिफारस',
      expectedNet: 'अपेक्षित निव्वळ उत्पन्न',
      priceTrend: '७-दिवसीय भाव कल',
      weatherRisk: 'हवामान व वाहतूक जोखीम',
      aiInsights: 'AI बाजार विश्लेषण',
      priceTrendChart: 'मागील आणि अंदाजित मंडी भाव आलेख',
      marketAlerts: 'सक्रिय भाव व हवामान सूचना',
      quickActions: 'जलद कृती',
      exploreMandis: 'सर्व मंड्यांची तुलना करा',
      askMandiAi: 'मंडी AI ला विचारा',
      openCalculator: 'निव्वळ नफा मोजा',
      viewForecast: 'भाव अंदाज पहा',
    },
    chat: {
      title: 'मंडी AI सहाय्यक',
      subtitle: 'मराठी, हिंदी किंवा इंग्रजीमध्ये प्रश्न विचारा — मंडी भाव आणि हवामानावर आधारित अचूक उत्तरे.',
      placeholder: 'तुमच्या पिकाचा भाव, मंडी किंवा हवामानाबद्दल विचारा...',
      send: 'पाठवा',
      thinking: 'मंडी भाव व हवामान तपासत आहे...',
      suggestedTitle: 'हे प्रश्न विचारून पहा:',
      prompts: [
        'माझा कांदा कुठे विकावा?',
        'पुढच्या आठवड्यात टोमॅटोचे भाव वाढतील का?',
        'कोणत्या मंडीमध्ये मला सर्वाधिक निव्वळ नफा मिळेल?',
        'पावसामुळे माझ्या पिकाच्या वाहतुकीवर परिणाम होईल का?',
        'सोयाबीन विकण्यासाठी योग्य वेळ कोणती?',
        'Where should I sell my onions?',
      ],
    },
    common: {
      quintal: 'क्विंटल',
      perQuintal: '₹/क्विंटल',
      estimateDisclaimer: 'मागील दरांवर आधारित सांख्यिकीय अंदाज — ही हमी किंमत नाही.',
      demoDataNotice: 'डेमो मोड: प्रात्यक्षिकासाठी संदर्भ डेटा दर्शवला आहे.',
      loading: 'लोड होत आहे...',
      save: 'जतन करा',
      search: 'शोधा...',
    },
  },
  hi: {
    brand: 'मंडीसेतु (MANDISETU)',
    tagline: 'AI कृषि और मंडी बाज़ार बुद्धिमत्ता',
    demoBadge: 'डेमो मोड (AGMARKNET संदर्भ)',
    liveWeather: 'लाइव मौसम डेटा',
    nav: {
      home: 'मुख्य पृष्ठ',
      dashboard: 'किसान डैशबोर्ड',
      findMandi: 'सर्वोत्तम मंडी खोजें',
      advisor: 'AI बाज़ार सलाहकार',
      forecast: 'भाव पूर्वानुमान',
      weather: 'मौसम बुद्धिमत्ता',
      calculator: 'शुद्ध लाभ कैलकुलेटर',
      marketplace: 'खरीदार बाज़ार',
      collective: 'सामूहिक बिक्री',
      orders: 'मेरे ऑर्डर',
      alerts: 'भाव अलर्ट',
      chat: 'मंडी AI चैटबॉट',
      settings: 'सेटिंग्स',
    },
    dashboard: {
      welcome: 'नमस्ते',
      subtitle: 'आपकी फसल के लिए मंडी भाव, परिवहन खर्च घटाकर शुद्ध कमाई और मौसम की सटीक सलाह।',
      selectLocation: 'आपका स्थान',
      selectCrop: 'चयनित फसल',
      quantityLabel: 'मात्रा (क्विंटल)',
      currentPrice: 'वर्तमान फसल भाव',
      bestMandi: 'सर्वोत्तम मंडी सुझाव',
      expectedNet: 'अनुमानित शुद्ध आय',
      priceTrend: '7-दिन का बाज़ार रुझान',
      weatherRisk: 'मौसम व परिवहन जोखिम',
      aiInsights: 'AI बाज़ार विश्लेषण',
      priceTrendChart: 'ऐतिहासिक और अनुमानित मंडी भाव चार्ट',
      marketAlerts: 'सक्रिय भाव व मौसम अलर्ट',
      quickActions: 'त्वरित विकल्प',
      exploreMandis: 'सभी मंडियों की तुलना करें',
      askMandiAi: 'मंडी AI से पूछें',
      openCalculator: 'शुद्ध लाभ जोड़ें',
      viewForecast: 'भाव पूर्वानुमान देखें',
    },
    chat: {
      title: 'मंडी AI सहायक',
      subtitle: 'हिंदी, मराठी या अंग्रेज़ी में पूछें — मंडी भाव, खर्च और मौसम डेटा पर आधारित उत्तर।',
      placeholder: 'मंडी भाव, शुद्ध मुनाफ़ा या मौसम जोखिम के बारे में पूछें...',
      send: 'भेजें',
      thinking: 'मंडी भाव और मौसम का विश्लेषण हो रहा है...',
      suggestedTitle: 'ये सवाल पूछकर देखें:',
      prompts: [
        'मेरा प्याज किस मंडी में बेचना सबसे ज़्यादा फायदेमंद रहेगा?',
        'क्या अगले हफ्ते टमाटर के भाव बढ़ेंगे?',
        'क्या इस हफ्ते बारिश से फसल परिवहन प्रभावित होगा?',
        'गेहूं बेचने का सबसे अच्छा समय क्या है?',
        'माझा कांदा कुठे विकावा?',
        'Which mandi gives me the highest net profit?',
      ],
    },
    common: {
      quintal: 'क्विंटल',
      perQuintal: '₹/क्विंटल',
      estimateDisclaimer: 'पिछले भाव पर आधारित सांख्यिकीय अनुमान — यह गारंटीड कीमत नहीं है।',
      demoDataNotice: 'डेमो मोड: प्रदर्शन के लिए संदर्भ डेटा दिखाया गया है।',
      loading: 'लोड हो रहा है...',
      save: 'सहेजें',
      search: 'खोजें...',
    },
  },
};
