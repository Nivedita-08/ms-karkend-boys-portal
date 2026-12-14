import { useRef, useState } from 'react';
import { trackAdmissionSupabase } from '../services/portalApi';

const STATUS_STEPS = ['Received', 'Documents verified', 'Interview date', 'Admitted'];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

function isValidGmail(email) {
  return GMAIL_REGEX.test(email.trim());
}

export default function AdmissionsTab({
  role,
  applications,
  onAddApplication,
  onAdvanceStage,
}) {
  const isOffice = role === 'accounts' || role === 'admin';
  const birthCertInputRef = useRef(null);
  const photoInputRef = useRef(null);

  const [formData, setFormData] = useState({
    studentName: '',
    className: '',
    dob: '',
    parentName: '',
    mobile: '',
    email: '',
    prevSchool: '',
    birthCertName: '',
    photoName: '',
    photoSizeMb: '',
    consentData: false,
    consentWa: true,
  });

  const [emailError, setEmailError] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);
  const [lookupInput, setLookupInput] = useState('MSK-2027-0231');
  const [trackedQuery, setTrackedQuery] = useState('MSK-2027-0231');
  const [remoteTrackedApp, setRemoteTrackedApp] = useState(null);

  const localTrackedApp = applications.find(
    (a) => a.appNo.toUpperCase() === trackedQuery.trim().toUpperCase()
  );
  const trackedApp = localTrackedApp || remoteTrackedApp;

  const runLookup = async (query) => {
    setTrackedQuery(query);
    setRemoteTrackedApp(null);
    const localHit = applications.find(
      (a) => a.appNo.toUpperCase() === query.trim().toUpperCase()
    );
    if (!localHit) {
      const remote = await trackAdmissionSupabase(query);
      if (remote) setRemoteTrackedApp(remote);
    }
  };

  const handleEmailChange = (value) => {
    setFormData({ ...formData, email: value });
    if (!value.trim()) {
      setEmailError('');
    } else if (!isValidGmail(value)) {
      setEmailError('Only a valid @gmail.com email is approved to move forward.');
    } else {
      setEmailError('');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFormData({ ...formData, photoName: '', photoSizeMb: '' });
      setPhotoError('');
      return;
    }

    const isAllowedType = /\.(jpe?g|png)$/i.test(file.name);
    if (!isAllowedType) {
      e.target.value = '';
      setFormData({ ...formData, photoName: '', photoSizeMb: '' });
      setPhotoError('Student photo must be a JPG or PNG image.');
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      e.target.value = '';
      setFormData({ ...formData, photoName: '', photoSizeMb: '' });
      setPhotoError(`Student photo must be max 2 MB (selected file is ${sizeMb} MB).`);
      return;
    }

    setPhotoError('');
    setFormData({
      ...formData,
      photoName: file.name,
      photoSizeMb: (file.size / (1024 * 1024)).toFixed(2),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isValidGmail(formData.email)) {
      setEmailError('Only a valid @gmail.com email is approved to move forward.');
      return;
    }

    if (!formData.photoName || photoError) {
      setPhotoError(photoError || 'Student photo is required (JPG/PNG, max 2 MB).');
      return;
    }

    const appNo = 'MSK-2027-' + Math.floor(1000 + Math.random() * 8999);
    const created = onAddApplication({
      appNo,
      studentName: formData.studentName.trim(),
      className: formData.className,
      dob: formData.dob,
      parentName: formData.parentName.trim(),
      mobile: formData.mobile.trim(),
      email: formData.email.trim(),
      prevSchool: formData.prevSchool.trim(),
      birthCertName: formData.birthCertName,
      photoName: formData.photoName,
    });
    setSubmissionResult(created);
    setLookupInput(appNo);
    setTrackedQuery(appNo);
    setEmailError('');
    setPhotoError('');
    if (birthCertInputRef.current) birthCertInputRef.current.value = '';
    if (photoInputRef.current) photoInputRef.current.value = '';
    setFormData({
      studentName: '',
      className: '',
      dob: '',
      parentName: '',
      mobile: '',
      email: '',
      prevSchool: '',
      birthCertName: '',
      photoName: '',
      photoSizeMb: '',
      consentData: false,
      consentWa: true,
    });
  };

  const handleQuickLookup = (appNo) => {
    setLookupInput(appNo);
    runLookup(appNo);
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Admission Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                System 1 · Online Admission
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                {isOffice ? 'Walk-In / Office Admission Entry' : 'New Admission Application'}
              </h2>
              <p className="text-xs text-slate-500">
                Fill on mobile in under 2 minutes. Instant WhatsApp + Email confirmation.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admStudentName">
                  Student Full Name *
                </label>
                <input
                  id="admStudentName"
                  type="text"
                  required
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admClass">
                  Class Applying For *
                </label>
                <select
                  id="admClass"
                  required
                  value={formData.className}
                  onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">Select Class</option>
                  <option value="Nursery">Nursery</option>
                  <option value="KG">KG</option>
                  <option value="Class 1">Class 1</option>
                  <option value="Class 2">Class 2</option>
                  <option value="Class 3">Class 3</option>
                  <option value="Class 4">Class 4</option>
                  <option value="Class 5">Class 5</option>
                  <option value="Class 6">Class 6</option>
                  <option value="Class 7">Class 7</option>
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admDob">
                  Date of Birth *
                </label>
                <input
                  id="admDob"
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admParentName">
                  Parent / Guardian Name *
                </label>
                <input
                  id="admParentName"
                  type="text"
                  required
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admMobile">
                  Parent WhatsApp Mobile *
                </label>
                <input
                  id="admMobile"
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admEmail">
                  Gmail Address (Verified to Proceed) *
                </label>
                <input
                  id="admEmail"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="parent@gmail.com"
                  className={`w-full px-3 py-2 rounded-xl border text-sm focus:ring-2 focus:outline-none ${
                    emailError
                      ? 'border-rose-400 focus:ring-rose-500'
                      : formData.email && isValidGmail(formData.email)
                        ? 'border-emerald-400 focus:ring-emerald-500'
                        : 'border-slate-300 focus:ring-blue-500'
                  }`}
                />
                {emailError ? (
                  <p className="text-[11px] text-rose-600 font-medium mt-1">{emailError}</p>
                ) : formData.email && isValidGmail(formData.email) ? (
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                    ✓ Valid Gmail verified — approved to move forward
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 mt-1">
                    Checked for valid <span className="font-mono">@gmail.com</span> address.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admPrevSchool">
                Previous School (if applicable)
              </label>
              <input
                id="admPrevSchool"
                type="text"
                value={formData.prevSchool}
                onChange={(e) => setFormData({ ...formData, prevSchool: e.target.value })}
                placeholder="e.g. Little Angels Academy"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50">
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admBirthCert">
                  Upload Birth Certificate (Optional · PDF/JPG)
                </label>
                <input
                  ref={birthCertInputRef}
                  id="admBirthCert"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      birthCertName: e.target.files?.[0]?.name || '',
                    })
                  }
                  className="text-xs text-slate-600 w-full"
                />
                {formData.birthCertName && (
                  <p className="text-[11px] text-emerald-700 mt-1 truncate">
                    Selected: {formData.birthCertName}
                  </p>
                )}
              </div>
              <div
                className={`p-3 rounded-xl border border-dashed ${
                  photoError
                    ? 'border-rose-400 bg-rose-50/40'
                    : formData.photoName
                      ? 'border-emerald-400 bg-emerald-50/40'
                      : 'border-slate-300 bg-slate-50'
                }`}
              >
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admPhoto">
                  Upload Student Photo (Required · JPG/PNG · Max 2 MB) *
                </label>
                <input
                  ref={photoInputRef}
                  id="admPhoto"
                  type="file"
                  required
                  accept=".jpg,.jpeg,.png"
                  onChange={handlePhotoChange}
                  className="text-xs text-slate-600 w-full"
                />
                {photoError && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1">{photoError}</p>
                )}
                {formData.photoName && !photoError && (
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1 truncate">
                    ✓ {formData.photoName} ({formData.photoSizeMb} MB)
                  </p>
                )}
              </div>
            </div>

            {/* DPDP Act 2023 Verifiable Parental Consent */}
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-2 text-xs text-slate-700">
              <p className="font-semibold text-blue-900">
                Data Use &amp; Verifiable Parental Consent (DPDP Act 2023)
              </p>
              <p className="text-slate-600">
                We collect only student &amp; parent details needed for admission processing, fee
                receipts, attendance alerts, and school notices. You can opt out of non-essential
                messages anytime.
              </p>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.consentData}
                  onChange={(e) => setFormData({ ...formData, consentData: e.target.checked })}
                  className="mt-0.5 rounded text-blue-600"
                />
                <span>
                  I am the parent/legal guardian and give verifiable consent to process this
                  child&apos;s admission data. *
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.consentWa}
                  onChange={(e) => setFormData({ ...formData, consentWa: e.target.checked })}
                  className="mt-0.5 rounded text-blue-600"
                />
                <span>
                  Opt-in to receive admission status, fee reminders, attendance alerts, and notices
                  on WhatsApp.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition shadow-sm cursor-pointer"
            >
              Submit Application
            </button>
          </form>

          {/* Confirmation Result Box */}
          {submissionResult && (
            <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-900">Application Saved!</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-mono font-bold">
                  {submissionResult.appNo}
                </span>
              </div>
              <div className="wa-template-box p-3 rounded-lg text-xs">
                <p className="font-semibold mb-1">WhatsApp Utility Template Sent:</p>
                <p>{submissionResult.waMsg}</p>
              </div>
              <p className="text-xs text-emerald-800">Backup confirmation also sent via Email.</p>
            </div>
          )}
        </div>

        {/* Application Status Tracker */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Check Admission Status</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter your application number (try{' '}
              <button
                type="button"
                onClick={() => handleQuickLookup('MSK-2027-0231')}
                className="text-blue-700 font-mono underline cursor-pointer"
              >
                MSK-2027-0231
              </button>{' '}
              or{' '}
              <button
                type="button"
                onClick={() => handleQuickLookup('MSK-2027-0198')}
                className="text-blue-700 font-mono underline cursor-pointer"
              >
                MSK-2027-0198
              </button>
              ).
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="e.g. MSK-2027-0231"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => runLookup(lookupInput)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer"
              >
                Track
              </button>
            </div>

            <div className="mt-5">
              {!trackedApp ? (
                <p className="text-xs text-rose-600 font-medium">
                  No application found for &ldquo;{trackedQuery}&rdquo;. Try MSK-2027-0231.
                </p>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{trackedApp.studentName}</p>
                      <p className="text-xs text-slate-500">
                        {trackedApp.className} &bull; Parent: {trackedApp.parentName}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 font-mono text-xs font-bold">
                      {trackedApp.appNo}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {STATUS_STEPS.map((step, idx) => {
                      const done = idx <= trackedApp.stage;
                      return (
                        <div key={step} className="flex items-center gap-2.5 text-xs">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center font-bold ${
                              done
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {done ? '✓' : idx + 1}
                          </span>
                          <span className={done ? 'font-semibold text-slate-900' : 'text-slate-400'}>
                            {step}
                            {idx === 2 && trackedApp.interviewDate
                              ? ` (${trackedApp.interviewDate})`
                              : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {isOffice && trackedApp.stage < 3 && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStage(trackedApp.appNo)}
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Advance to: {STATUS_STEPS[trackedApp.stage + 1]} &amp; Notify Parent
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {isOffice ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-slate-900">
                  Office Applications Database
                </h4>
                <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">
                  Staff 2FA View
                </span>
              </div>
              <div className="space-y-2 text-xs">
                {applications.map((a) => (
                  <div
                    key={a.appNo}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleQuickLookup(a.appNo)}
                      className="text-left flex-1 hover:text-blue-700 cursor-pointer"
                    >
                      <p className="font-bold text-slate-900">
                        {a.studentName}{' '}
                        <span className="font-normal text-slate-500">({a.className})</span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {a.appNo} · {STATUS_STEPS[a.stage]}
                      </p>
                    </button>
                    {a.stage < 3 && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStage(a.appNo)}
                        className="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        Next Stage
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-5 shadow-sm space-y-2 text-xs text-blue-900">
              <h4 className="text-sm font-bold">Parent Privacy Protection</h4>
              <p>
                Other families&apos; applications are hidden in Parent View. Use your unique
                Application Number (sent on WhatsApp &amp; Email) to check your child&apos;s live
                status.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
