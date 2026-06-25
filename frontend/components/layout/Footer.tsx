export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid rgba(20,99,255,0.16)', padding: '2rem 0', background: '#07111f' }}>
      <div className="section-container flex flex-col md:flex-row items-center justify-between gap-4">
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.8rem', color: '#536173' }}>
          (c) 2026 Rohith Dharavathu
        </div>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#536b80' }}>
          AI Engineer - systems past the demo - resume packet ready
        </div>
      </div>
    </footer>
  );
}

