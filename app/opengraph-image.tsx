import {ImageResponse} from 'next/og';

export const runtime = 'edge';
export const alt = 'Ten10 Cocktails — A Perfect 10 at Every Event';
export const size = {width: 1200, height: 630};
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
          padding: '64px 72px',
          background:
            'radial-gradient(circle at 82% 20%, rgba(12, 199, 90, 0.22), transparent 48%), radial-gradient(circle at 18% 85%, rgba(255, 212, 43, 0.18), transparent 46%), linear-gradient(135deg, #130226 0%, #240944 55%, #0D011B 100%)',
          color: '#FAF7F2',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#FFD42B',
              textTransform: 'uppercase',
            }}
          >
            <span>Ten10 Cocktails</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 20px',
              borderRadius: '999px',
              border: '1px solid rgba(12, 199, 90, 0.45)',
              backgroundColor: 'rgba(12, 199, 90, 0.14)',
              color: '#0CC75A',
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            Lagos, Nigeria
          </div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.025em',
              color: '#FAF7F2',
            }}
          >
            A perfect 10 at every event.
          </div>
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.38,
              color: '#D8CEE5',
              maxWidth: '900px',
            }}
          >
            Craft cocktails, cold-pressed juices, mixers, and mobile event bar
            hospitality for weddings, birthdays, corporate events, and private
            celebrations.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(250, 247, 242, 0.16)',
            paddingTop: '24px',
            fontSize: 22,
            color: '#D8CEE5',
          }}
        >
          <span>ten10cocktails.co.ng</span>
          <span style={{color: '#FFD42B', fontWeight: 700}}>
            WhatsApp +234 8038408776
          </span>
        </div>
      </div>
    ),
    {...size}
  );
}
