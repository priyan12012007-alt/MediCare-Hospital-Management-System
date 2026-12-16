import { Info } from 'lucide-react';

const DemoNoticeBanner = ({ text }) => (
  <div className="demo-banner" role="note">
    <Info size={18} style={{ flexShrink: 0 }} />
    <span>
      {text ||
        'Classroom Learning Demo: Passwords use bcryptjs hashing/comparison only. No JWT, access tokens, or authenticated sessions are used.'}
    </span>
  </div>
);

export default DemoNoticeBanner;
