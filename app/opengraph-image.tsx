import { ImageResponse } from 'next/og';

export const alt = 'Better Call Sim — Financial and estate planning';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function SocialImage() {
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: '64px 72px', background: '#21130f', color: '#f7f0e4', fontFamily: 'sans-serif', borderBottom: '18px solid #e6c783' }}>
      <div style={{ display: 'flex', fontSize: 32, color: '#e6c783', fontWeight: 700 }}>BETTER CALL SIM</div>
      <div style={{ display: 'flex', flexDirection: 'column', fontSize: 72, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-2px' }}>
        <span>Your wealth. Your family.</span>
        <span style={{ color: '#e6c783' }}>One joined-up plan.</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 26 }}>
        <span>Financial planning · Estate planning · Property finance</span>
        <span style={{ color: '#c4beb4', fontSize: 23 }}>bettercallsim.co.uk</span>
      </div>
    </div>,
    size,
  );
}
