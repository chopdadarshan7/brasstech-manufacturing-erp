import { PageHeader } from '../components/Ui';

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Brasstech Engineering Pvt. Ltd. — Company Profile"
        subtitle="Official Company & Facility Information (Jamnagar, Gujarat, India)"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <img
            src="/images/facility-wide.webp"
            alt="Brasstech Manufacturing Facility"
            className="h-56 w-full object-cover"
          />
          <div className="p-5">
            <img
              src="/brand/brasstech-logo.png"
              alt="Brasstech Logo"
              className="mb-3 h-10 w-auto object-contain"
            />
            <h3 className="text-base font-bold text-slate-900">BRASSTECH ENGINEERING PVT. LTD.</h3>
            <p className="mt-1 text-sm text-slate-600">
              Plot No. 3080 / 3081, Phase-3, G.I.D.C., Dared, Jamnagar – 361 004, Gujarat, INDIA
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
              <div><strong>Established:</strong> 2007</div>
              <div><strong>Workforce:</strong> 100+ Team Members</div>
              <div><strong>Export Reach:</strong> 40+ Countries</div>
              <div><strong>Operations:</strong> 24/7 Three-Shift Plant</div>
              <div><strong>Website:</strong> www.brasstechengineering.com</div>
              <div><strong>Email:</strong> info@brasstech.in</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Certifications &amp; Quality Systems
          </h3>
          <div className="flex flex-wrap gap-2">
            {['IATF 16949:2016', 'ISO 9001:2015', 'ISO 14001', 'ISO 45001', 'PED Certified'].map((cert) => (
              <span key={cert} className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-[#0099d8] border border-sky-200">
                {cert}
              </span>
            ))}
          </div>
          <h3 className="pt-2 text-sm font-bold uppercase tracking-wider text-slate-700">
            Manufacturing &amp; Metrology Capabilities
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
            <li>Brass Extrusion: 650-Ton press, 5–100 mm profiles, 250+ Tons/month</li>
            <li>Hot Forging: Horizontal core forging presses (100T–400T), 25 g–6 kg</li>
            <li>CNC Turning &amp; Sliding Head: Tsugami (Japan), DMG (Germany), Jyoti &amp; ACE Design</li>
            <li>VMC Machining: DMG (Germany), Makino (Japan), Jyoti &amp; KTM</li>
            <li>In-House Testing: AMETEK Germany Spectrometer, Mitutoyo CMM (±2 µm), Contracer CV-2100, Sipcon Vision System, Pressure Test up to 35,000 Psi</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
