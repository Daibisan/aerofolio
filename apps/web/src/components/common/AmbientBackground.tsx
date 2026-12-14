export function AmbientBackground() {
  return (
    <>
      <div className="sunbeam-overlay" />
      <div
        className="aurora-ribbon"
        style={{
          top: '-40px',
          right: '12%',
          width: '480px',
          height: '170px',
          background:
            'linear-gradient(90deg, rgba(56, 189, 248, 0.32), rgba(255, 255, 255, 0.65))',
          transform: 'rotate(-10deg)',
        }}
      />
      <div
        className="aurora-ribbon"
        style={{
          bottom: '60px',
          left: '6%',
          width: '440px',
          height: '150px',
          background:
            'linear-gradient(90deg, rgba(52, 211, 153, 0.24), rgba(125, 211, 252, 0.28))',
          transform: 'rotate(8deg)',
        }}
      />
      <div
        className="bg-bubble hidden sm:block"
        style={{
          top: '105px',
          left: '5%',
          width: '46px',
          height: '46px',
          animationDelay: '0s',
        }}
      />
      <div
        className="bg-bubble hidden md:block"
        style={{
          top: '155px',
          left: '9%',
          width: '20px',
          height: '20px',
          animationDelay: '1.5s',
        }}
      />
      <div
        className="bg-bubble hidden lg:block"
        style={{
          bottom: '120px',
          right: '5%',
          width: '64px',
          height: '64px',
          animationDelay: '0.8s',
        }}
      />
      <div
        className="bg-bubble hidden md:block"
        style={{
          top: '520px',
          left: '3%',
          width: '34px',
          height: '34px',
          animationDelay: '2.2s',
        }}
      />
    </>
  );
}