import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/lib/constants';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') ?? SITE_NAME).slice(0, 90);
  const section = (searchParams.get('section') ?? 'Archive').slice(0, 30);
  const category = (searchParams.get('category') ?? '').slice(0, 40);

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
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              OL
            </div>
            <span style={{ fontSize: '26px', fontWeight: 600 }}>{SITE_NAME}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
              {section}
            </span>
            {category ? (
              <span
                style={{
                  fontSize: '18px',
                  color: '#57534E',
                  border: '2px solid #E2DDD3',
                  backgroundColor: '#FFFFFF',
                  padding: '6px 16px',
                  borderRadius: '8px',
                }}
              >
                {category}
              </span>
            ) : null}
          </div>
        </div>

        <div
          style={{
            fontSize: '60px',
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: '#18181B',
            maxWidth: '1000px',
          }}
        >
          {title}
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
          <span>Find ready-to-use AI prompts, skills, designs &amp; ideas</span>
          <span style={{ color: '#18181B', fontWeight: 600 }}>open-library</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
