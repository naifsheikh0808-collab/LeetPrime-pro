/**
 * Canonical Company Tier & Sub-Category Classification
 * Shared across Target Companies (/dsa/companies) and Company Detail (/dsa/companies/[slug]).
 */

export type CompanyTierLabel = "Tier 1" | "Tier 2" | "Tier 3";

export const MANGOS = new Set([
  "meta", "amazon", "netflix", "google", "openai", "oracle", "salesforce", "facebook",
]);

// Tier 1: FAANG/MAANG + elite product MNCs + top Indian unicorns + HFTs/Quant funds
export const TIER1 = new Set([
  // FAANG/MAANG core
  "google", "amazon", "microsoft", "meta", "apple", "netflix", "facebook", "oracle",
  // Elite Global Tech
  "nvidia", "uber", "linkedin", "salesforce", "adobe", "airbnb", "atlassian",
  "stripe", "databricks", "figma", "snowflake", "coinbase", "palantir",
  "bytedance", "twitter", "openai", "anthropic", "deepmind", "spacex",
  "shopify", "cloudflare", "datadog", "canva", "okta", "servicenow", "workday",
  "intuit", "autodesk", "doordash", "lyft", "instacart", "spotify", "dropbox",
  "reddit", "pinterest", "twilio", "roblox", "riot-games", "epic-games",
  "duolingo", "notion", "discord", "asana", "hubspot", "rubrik", "crowdstrike",
  "palo-alto-networks", "mongodb", "confluent", "cockroach-labs",
  // HFT / Quant (Tier 0 but labelled as Tier 1 for student placement context)
  "jane-street", "two-sigma", "jump-trading", "citadel", "de-shaw", "tower-research",
  "graviton", "optiver", "akuna-capital", "drw", "imc", "hrt", "sig", "peak6",
  "squarepoint-capital", "millennium", "point72", "worldquant", "bridgewater-associates",
  // Top Indian Product Unicorns
  "flipkart", "swiggy", "zomato", "phonepe", "zepto", "razorpay", "dream11",
  "postman", "cred", "meesho", "groww", "freshworks", "zoho", "paytm",
  "ola", "oyo", "nykaa", "sharechat", "hotstar", "myntra", "cars24",
  "blinkit", "delhivery", "juspay", "cashfree", "razorpay", "darwinbox",
  "innovaccer", "clevertap", "moengage", "browserstack", "postman", "chargebee",
  "sentry", "glean", "scaler", "lenskart",
  // Global Product Giants (well-known, high prestige)
  "grab", "gojek", "tiktok", "coupang", "tokopedia", "shopee", "agoda",
  "booking.com", "bookingcom", "expedia", "tripadvisor", "airwallex", "wise", "revolut",
  "robinhood", "chime", "affirm", "plaid", "marqeta", "rippling", "gusto",
  "anduril", "scale-ai", "applied-intuition", "waymo", "cruise-automation",
  "aurora", "mobileye", "nuro", "rivian", "tesla",
  "samsung", "qualcomm", "broadcom", "amd", "huawei", "baidu", "alibaba", "tencent",
  "walmart-labs", "target",
]);

// Tier 2: Enterprise tech, FinTech banks, established mid-tier, larger Indian IT (non-WITCH)
export const TIER2 = new Set([
  // Finance / Banks (Tech roles)
  "goldman-sachs", "jpmorgan", "morgan-stanley", "visa", "mastercard", "american-express",
  "barclays", "deutsche-bank", "hsbc", "bny-mellon", "blackrock", "fidelity", "capital-one",
  "wells-fargo", "bank-of-america", "citi", "rbc", "ubs", "blackstone", "natwest",
  "aqr-capital-management", "societe-generale", "bnp-paribas", "nasdaq", "cme-group",
  "interactive-brokers", "msci", "factset", "bloomberg", "edelweiss",
  // Enterprise / Legacy Tech MNCs
  "oracle", "cisco", "intel", "ibm", "dell", "sap", "vmware", "qualys",
  "akamai", "nutanix", "netapp", "splunk", "commvault", "symantec", "veritas",
  "fortinet", "f5-networks", "citrix", "opentext", "teradata", "informatica",
  "tableau", "microstrategy", "cloudera", "singlestore", "couchbase", "yugabyte",
  "synopsys", "cadence", "ansys", "mathworks", "national-instruments", "garmin",
  "arista-networks", "juniper", "juniper-networks", "bosch", "ericsson", "nokia", "siemens", "schneider-electric",
  "honeywell", "ge-digital", "ge-healthcare", "general-electric", "general-motors",
  "boeing", "hp", "hpe", "amd", "texas-instruments", "broadcom", "mobileye",
  "western-digital", "pure-storage", "netapp", "cohesity", "rubrik", "druva",
  "commvault", "veeam", "veritas",
  // Indian IT (non-WITCH, decent product exposure)
  "ltimindtree", "mindtree", "mphasis", "hexaware", "nagarro", "globallogic",
  "persistent-systems", "thoughtworks", "publicis-sapient", "epam-systems",
  "luxoft", "altimetrik", "hashedin", "fractal-analytics", "tiger-analytics",
  "analytics-quotient", "quantiphi", "sigmoid",
  // Mid-tier Global Product Companies
  "paypal", "ebay", "yelp", "zillow", "wayfair", "grubhub", "doordash",
  "poshmark", "fiverr", "groupon", "houzz", "redfin", "zillow", "tripadvisor",
  "booking.com", "bookingcom", "expedia", "airbus", "maersk",
  "unity", "ubisoft", "activision", "zynga", "ea", "epic-games", "roblox",
  "shopify", "wix", "squarespace", "godaddy",
  "zendesk", "freshworks", "servicenow", "atlassian", "okta", "docusign",
  "box", "dropbox", "evernote", "zoom", "twitch", "vimeo", "hulu", "disney",
  "warnermedia", "comcast", "att", "verizon", "tesco", "walmart",
  "rakuten", "mercari", "zalando", "delivery-hero",
  "paycom", "adp", "workday", "sap", "oracle", "salesforce",
  "veeva", "cerner", "epic-systems", "athenahealth", "oscar-health", "flatiron-health",
  "optum", "cigna", "usaa", "liberty-mutual", "state-farm",
  "qualtrics", "gainsight", "amplitude", "mixpanel", "liveramp", "criteo",
  "pubmatic", "quantcast", "the-trade-desk", "appnexus",
  "snowflake", "databricks", "confluent", "mongodb", "cockroach-labs", "yugabyte",
  "samsara", "motive", "toast", "gusto", "rippling",
  "affirm", "chime", "robinhood", "plaid", "marqeta", "sofi", "remitly",
  "navan", "tripactions", "concur",
  "peloton", "strava", "nike", "starbucks", "mcdonalds",
  "udemy", "coursera", "duolingo", "chegg",
  "indeedcom", "indeed", "glassdoor", "ziprecruiter", "linkedin",
  "ola", "rapido", "swiggy", "zomato", "oyo", "paytm", "nykaa",
  "airtel", "jio", "kotak-mahindra-bank", "axis-bank", "hdfc", "icici",
  "national-payments-corporation-of-india", "lendingkart",
  "tech-mahindra", "hcl",
  // Other well-known product companies
  "atlassian", "canva", "xero", "seek", "realestate-com-au",
  "traveloka", "grab", "tokopedia", "gojek", "shopee", "lazada",
  "coupang", "baemin", "kakao", "naver", "line",
  "meituan", "didi", "netease", "jd",
  "okx", "coinswitch-kuber", "wazirx", "bitgo",
  "klarna", "adyen", "mollie", "checkout",
  "figma", "miro", "notion", "airtable", "coda",
  "grammarly", "jasper", "copy-ai",
  "sentry", "datadog", "new-relic", "dynatrace", "pagerduty",
  "harness", "hashicorp", "chef", "puppet", "ansible",
  "cloudflare", "fastly", "akamai",
  "twilio", "sendgrid", "vonage", "agora",
  "segment", "amplitude", "mixpanel", "heap",
  "hotjar", "userleap", "pendo",
]);

export const T1_FAANG_MAANG = new Set([
  "google", "amazon", "microsoft", "meta", "apple", "netflix",
]);
export const T1_ELITE_GLOBAL = new Set([
  "nvidia", "uber", "linkedin", "salesforce", "adobe", "airbnb", "atlassian",
  "stripe", "databricks", "figma", "snowflake", "coinbase", "palantir",
  "bytedance", "twitter", "shopify", "cloudflare", "datadog", "canva",
  "okta", "servicenow", "workday", "intuit", "autodesk", "doordash", "lyft",
  "instacart", "spotify", "dropbox", "reddit", "pinterest", "twilio",
  "roblox", "riot-games", "epic-games", "duolingo", "notion", "discord",
  "asana", "hubspot", "rubrik", "crowdstrike", "palo-alto-networks",
  "mongodb", "confluent", "cockroach-labs", "samsung", "qualcomm",
  "broadcom", "amd", "huawei", "baidu", "alibaba", "tencent", "walmart-labs", "target",
]);
export const T1_HFT_QUANT = new Set([
  "jane-street", "two-sigma", "jump-trading", "citadel", "de-shaw", "tower-research",
  "graviton", "optiver", "akuna-capital", "drw", "imc", "hrt", "sig", "peak6",
  "squarepoint-capital", "millennium", "point72", "worldquant", "bridgewater-associates",
]);
export const T1_INDIAN_UNICORNS = new Set([
  "flipkart", "swiggy", "zomato", "phonepe", "zepto", "razorpay", "dream11",
  "postman", "cred", "meesho", "groww", "freshworks", "zoho", "paytm",
  "ola", "oyo", "nykaa", "sharechat", "hotstar", "myntra", "cars24",
  "blinkit", "delhivery", "juspay", "cashfree", "darwinbox",
  "innovaccer", "clevertap", "moengage", "browserstack", "chargebee",
  "sentry", "glean", "scaler", "lenskart",
]);
export const T1_AI_AUTONOMOUS = new Set([
  "openai", "anthropic", "deepmind", "waymo", "cruise-automation",
  "aurora", "mobileye", "nuro", "rivian", "tesla", "spacex",
  "anduril", "scale-ai", "applied-intuition",
]);
export const T1_GLOBAL_PRODUCT = new Set([
  "grab", "gojek", "tiktok", "coupang", "tokopedia", "shopee", "agoda",
  "bookingcom", "expedia", "tripadvisor", "airwallex", "wise", "revolut",
  "robinhood", "chime", "affirm", "plaid", "marqeta", "rippling", "gusto",
]);

export const T2_BANKS_FINANCE = new Set([
  "goldman-sachs", "jpmorgan", "morgan-stanley", "visa", "mastercard", "american-express",
  "barclays", "deutsche-bank", "hsbc", "bny-mellon", "blackrock", "fidelity", "capital-one",
  "wells-fargo", "bank-of-america", "citi", "rbc", "ubs", "blackstone", "natwest",
  "aqr-capital-management", "societe-generale", "bnp-paribas", "nasdaq", "cme-group",
  "interactive-brokers", "msci", "factset", "bloomberg", "edelweiss",
]);
export const T2_ENTERPRISE_TECH = new Set([
  "oracle", "cisco", "intel", "ibm", "dell", "sap", "vmware", "qualys",
  "akamai", "nutanix", "netapp", "splunk", "commvault", "symantec", "veritas",
  "fortinet", "f5-networks", "citrix", "opentext", "teradata", "informatica",
  "tableau", "microstrategy", "cloudera", "singlestore", "couchbase", "yugabyte",
  "synopsys", "cadence", "mathworks", "national-instruments", "garmin",
  "arista-networks", "juniper", "juniper-networks", "bosch", "ericsson", "nokia", "siemens", "schneider-electric",
  "honeywell", "ge-digital", "ge-healthcare", "general-electric", "general-motors",
  "boeing", "hp", "hpe", "texas-instruments", "western-digital",
  "pure-storage", "cohesity", "rubrik", "druva",
]);
export const T2_INDIAN_IT = new Set([
  "ltimindtree", "mindtree", "mphasis", "hexaware", "nagarro", "globallogic",
  "persistent-systems", "thoughtworks", "publicis-sapient", "epam-systems",
  "luxoft", "altimetrik", "hashedin", "fractal-analytics", "tiger-analytics",
  "analytics-quotient", "quantiphi", "sigmoid", "tech-mahindra", "hcl",
]);
export const T2_MID_GLOBAL = new Set([
  "paypal", "ebay", "yelp", "zillow", "wayfair", "grubhub", "poshmark",
  "fiverr", "groupon", "houzz", "redfin", "tripadvisor", "expedia", "airbus", "maersk",
  "unity", "ubisoft", "activision", "zynga", "wix", "squarespace", "godaddy",
  "zendesk", "docusign", "box", "dropbox", "zoom", "twitch", "vimeo",
  "hulu", "disney", "warnermedia", "comcast", "att", "verizon", "tesco", "walmart",
  "rakuten", "mercari", "zalando", "traveloka", "kakao", "naver", "line",
  "meituan", "netease", "jd",
]);
export const T2_INDIAN_PRODUCT = new Set([
  "ola", "swiggy", "zomato", "oyo", "paytm", "nykaa", "sharechat",
  "airtel", "jio", "kotak-mahindra-bank", "axis-bank",
  "national-payments-corporation-of-india", "lendingkart",
  "qualtrics", "gainsight", "amplitude", "mixpanel", "liveramp", "criteo",
  "pubmatic", "quantcast", "the-trade-desk",
  "samsara", "motive", "toast", "gusto", "rippling",
  "sofi", "remitly", "navan", "tripactions",
  "veeva", "cerner", "epic-systems", "athenahealth", "oscar-health",
  "flatiron-health", "optum", "usaa", "liberty-mutual", "state-farm",
  "udemy", "coursera", "glassdoor", "ziprecruiter",
  "okx", "coinswitch-kuber", "bitgo", "adp", "paycom",
]);

export const T3_SERVICE_OUTSOURCING = new Set([
  "tcs", "infosys", "wipro", "accenture", "cognizant", "capgemini",
  "deloitte", "ey", "pwc", "kpmg", "bcg", "mckinsey", "exl", "ust",
  "amdocs", "brillio", "virtusa", "wissen",
]);

export function getCompanyTierLabel(normalizedName: string): CompanyTierLabel {
  const norm = normalizedName.toLowerCase();
  if (TIER1.has(norm)) return "Tier 1";
  if (TIER2.has(norm)) return "Tier 2";
  return "Tier 3";
}
