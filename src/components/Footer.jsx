import Link from 'next/link';

export default function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <div className="footer-brand">
          <div className="logo-icon-sm">🌱</div>
          <h3>FoodBridge</h3>
          <p>Smart Food Waste Reduction & Redistribution Platform. Connecting donors, NGOs, and volunteers to eliminate food waste and feed communities.</p>
        </div>
        <div className="footer-col">
          <h4>Platform</h4>
          <ul>
            <li><Link href="/donate">Donate Food</Link></li>
            <li><Link href="/browse">Browse Listings</Link></li>
            <li><Link href="/tracking">Track Delivery</Link></li>
            <li><Link href="/dashboard/donor">Dashboard</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Users</h4>
          <ul>
            <li><Link href="/auth/register?role=donor">Register as Donor</Link></li>
            <li><Link href="/auth/register?role=ngo">Register as NGO</Link></li>
            <li><Link href="/auth/register?role=volunteer">Become a Volunteer</Link></li>
            <li><Link href="/auth/login">Admin Portal</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Project</h4>
          <ul>
            <li><Link href="#">SRS Document</Link></li>
            <li><Link href="#">Architecture Docs</Link></li>
            <li><Link href="#">API Reference</Link></li>
            <li><Link href="#">PCCOE, Pune 2026</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 FoodBridge — Pruthviraj Mule, Mohd. Zeeshan Siddique, Khush Paliwal · PCCOE Pune</p>
        <div className="badges">
          <span className="badge-sm">Next.js</span>
          <span className="badge-sm">MongoDB</span>
          <span className="badge-sm">Agile Scrum</span>
          <span className="badge-sm">IEEE SRS</span>
        </div>
      </div>
    </footer>
  );
}
