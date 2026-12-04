import { ImageResponse } from 'next/og';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/constants';

export const runtime = 'edge';
export const alt = `${SITE_NAME} — AI Prompts, Agent Skills, UI Designs & Ideas`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F7F5F0',
          color: '#18181B',
          padding: '64px 72px',
          border: '16px solid #EFECE5',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #E2DDD3',
            paddingBottom: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#18181B',
                color: '#F7F5F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                fontWeight: 700,
              }}
            >
              OL
            </div>
            <span style={{ fontSize: '28px', fontWeight: 600, letterSpacing: '-0.02em' }}>
              {SITE_NAME}
            </span>
          </div>
          <span
            style={{
              fontSize: '18px',
              color: '#1D4ED8',
              backgroundColor: '#DBEAFE',
              padding: '8px 18px',
              borderRadius: '8px',
              fontWeight: 600,
            }}
          >
            Prompts · Skills · Designs · Ideas
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '960px' }}>
          <div
            style={{
              fontSize: '64px',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: '#18181B',
            }}
          >
            An open shelf for prompts, skills, and craft.
          </div>
          <div style={{ fontSize: '26px', lineHeight: 1.4, color: '#57534E' }}>
            {SITE_DESCRIPTION}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #E2DDD3',
            paddingTop: '20px',
            fontSize: '20px',
            color: '#57534E',
          }}
        >
          <span>open-library-goateddhleminh.vercel.app</span>
          <span style={{ color: '#18181B', fontWeight: 600 }}>Open Source Archive</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
