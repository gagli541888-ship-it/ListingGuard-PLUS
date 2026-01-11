// api/check.js
import OpenAI from 'openai';

// 从环境变量获取 Key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://wolfai.top/v1" 
});

export default async function handler(req, res) {
  // 1. 允许跨域 (CORS) - 这样你的网页才能访问这个接口
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // 处理预检请求
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // 只允许 POST 请求
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: '请输入文案' });
  }

  try {
    // 2. 调用 OpenAI
    const completion = await openai.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: "你是一个专业的亚马逊合规专家。请检测用户输入的文案是否存在侵权风险、违禁词或合规问题。如果存在，请列出具体问题；如果不存在，请回复'文案安全'。" 
        },
        { role: "user", content: text }
      ],
      model: "gpt-4o-mini", // 为了省钱先用 3.5，以后可以改 gpt-4
    });

    const result = completion.choices[0].message.content;

    // 3. 返回结果给前端
    return res.status(200).json({ result: result });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'AI 检测服务暂时繁忙，请稍后再试' });
  }
}