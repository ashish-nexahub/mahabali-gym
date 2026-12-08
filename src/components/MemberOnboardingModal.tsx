import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  CheckCircle2,
  FileCheck2,
  HeartPulse,
  Loader2,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import type { Member } from '../types';

interface MemberOnboardingModalProps {
  open: boolean;
  member: Member | null;
  onClose?: () => void;
  onSubmit: (
    memberId: string,
    payload: {
      emergencyContactName: string;
      emergencyContactPhone: string;
      aadhaarNo: string;
      address: string;
      weightKg: number;
      heightCm: number;
      restingBpm: number;
      signedName: string;
    }
  ) => Promise<void>;
}

export const MemberOnboardingModal: React.FC<MemberOnboardingModalProps> = ({
  open,
  member,
  onClose,
  onSubmit,
}) => {
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [aadhaarNo, setAadhaarNo] = useState('');
  const [address, setAddress] = useState('');
  const [weightKg, setWeightKg] = useState(member?.weightKg ? String(member.weightKg) : '');
  const [heightCm, setHeightCm] = useState(member?.heightCm ? String(member.heightCm) : '');
  const [restingBpm, setRestingBpm] = useState(member?.restingBpm ? String(member.restingBpm) : '');
  const [healthAccepted, setHealthAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [signedName, setSignedName] = useState(member?.name || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (member) {
      setWeightKg(member.weightKg ? String(member.weightKg) : '');
      setHeightCm(member.heightCm ? String(member.heightCm) : '');
      setRestingBpm(member.restingBpm ? String(member.restingBpm) : '');
      setSignedName(member.name);
    }
  }, [member]);

  if (!open || !member) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (
      !emergencyContactName.trim() ||
      !emergencyContactPhone.trim() ||
      !aadhaarNo.trim() ||
      !address.trim()
    ) {
      setError('Please complete emergency contact, Aadhaar number, and residential address.');
      return;
    }
    if (!Number(weightKg) || !Number(heightCm) || !Number(restingBpm)) {
      setError('Please enter your actual Weight (kg), Height (cm), and Resting BPM.');
      return;
    }
    if (!healthAccepted || !termsAccepted || !signedName.trim()) {
      setError('Please accept the Health Declaration, Terms & Conditions, and sign your name.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(member.id, {
        emergencyContactName: emergencyContactName.trim(),
        emergencyContactPhone: emergencyContactPhone.trim(),
        aadhaarNo: aadhaarNo.trim(),
        address: address.trim(),
        weightKg: Number(weightKg),
        heightCm: Number(heightCm),
        restingBpm: Number(restingBpm),
        signedName: signedName.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save onboarding details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5"
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 sm:p-7"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  Admission Profile &amp; Health Declaration
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Welcome {member.name} ({member.id}) • Complete this form to unlock your Week-1 Gym Guide
                </p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Personal & Identity Details */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <ShieldCheck className="h-4 w-4" />
                1. Personal, Emergency &amp; KYC Details
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Emergency Contact Name *"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <input
                  type="tel"
                  placeholder="Emergency Contact Phone *"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Aadhaar Card Number (12 digits) *"
                  value={aadhaarNo}
                  onChange={(e) => setAadhaarNo(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Full Residential Address *"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>

            {/* Physical & BPM Test Record */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <HeartPulse className="h-4 w-4" />
                2. Physical Measurements &amp; Resting BPM Test Record
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-500">Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="e.g. 74"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-zinc-500">Height (cm) *</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="e.g. 176"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
                    <Activity className="h-3 w-3 text-rose-500" /> Resting BPM Test *
                  </label>
                  <input
                    type="number"
                    value={restingBpm}
                    onChange={(e) => setRestingBpm(e.target.value)}
                    placeholder="e.g. 70"
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Health Declaration & Terms and Conditions */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <FileCheck2 className="h-4 w-4" />
                3. Health Declaration &amp; Terms &amp; Conditions
              </p>
              <div className="max-h-28 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-3 text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                <p>
                  <strong>PAR-Q &amp; Health Declaration:</strong> I confirm that I am physically fit
                  to participate in strength, cardio, and conditioning training at Mahabali Gym, and
                  have disclosed any cardiovascular, orthopedic, or medical conditions.
                </p>
                <p className="mt-1.5">
                  <strong>Safety &amp; Coaching Policy:</strong> During Week 1, I will follow the
                  assigned Mahabali Basic Gym Starter Guide. After Week 1, the Admin will assign my
                  dedicated Coach and customized exercise split. I agree to re-rack weights, carry a
                  towel, and follow arena safety rules.
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={healthAccepted}
                  onChange={(e) => setHealthAccepted(e.target.checked)}
                  className="mt-0.5 accent-amber-500"
                />
                <span>
                  I accept the <strong>Health Declaration</strong> and confirm my BPM &amp; physical
                  details are accurate.
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 accent-amber-500"
                />
                <span>
                  I accept Mahabali Gym <strong>Terms &amp; Conditions</strong> and Week-1 starter
                  instructions.
                </span>
              </label>

              <div>
                <label className="text-[11px] font-semibold text-zinc-500">
                  Digital Signature (Type Full Name) *
                </label>
                <input
                  type="text"
                  value={signedName}
                  onChange={(e) => setSignedName(e.target.value)}
                  placeholder="Sign your full name"
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-serif text-sm italic text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-extrabold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Accept, Sign &amp; Continue to My Member Page
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
