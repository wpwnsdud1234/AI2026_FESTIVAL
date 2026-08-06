import { handleFestivalsQuery } from '../src/data/festivalService';

export default async function handler(req: any, res: any) {
  try {
    const query = req.query || {};
    const data = await handleFestivalsQuery(query);
    
    // Enable CORS for Vercel deployment
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    return res.status(200).json(data);
  } catch (error: any) {
    console.error('Vercel API Handler Error:', error);
    return res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.',
      items: [],
      error: error?.message
    });
  }
}
