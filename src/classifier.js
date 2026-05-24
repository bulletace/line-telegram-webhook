const categoryRules = [
  {
    category: "urgent",
    keywords: ["投訴", "客訴", "不滿", "緊急", "馬上"]
  },
  {
    category: "childcare",
    keywords: ["保母", "到府", "育嬰", "月嫂"]
  },
  {
    category: "lactation",
    keywords: ["泌乳", "塞奶", "乳腺", "母乳"]
  },
  {
    category: "postpartum_rehab",
    keywords: ["產康", "骨盆", "腹直肌", "綁腹"]
  },
  {
    category: "24h protection",
    keywords: ["24h守護", "點點兒醫師", "醫護在線"]
  }
];

function classifyMessage(text) {
  const normalizedText = String(text || "").toLowerCase();

  const matchedRule = categoryRules.find((rule) =>
    rule.keywords.some((keyword) => normalizedText.includes(keyword.toLowerCase()))
  );

  return matchedRule ? matchedRule.category : "general";
}

module.exports = {
  classifyMessage,
  categoryRules
};
