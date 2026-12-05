import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Edit3,
  LifeBuoy,
  Phone,
  Save,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { EMERGENCY_GUIDES } from '../data/emergencyGuides';
import { EmergencyContact } from '../types/flowbalance';
import { formatDateTime, SimulatedTag, SystemStatusBadge } from '../components/common/StatusBadge';

export const EmergencyAssistancePage: React.FC = () => {
  const { telemetry, contacts, saveContacts } = useFlowBalance();

  const matchedGuide = useMemo(() => {
    const found = EMERGENCY_GUIDES.find((g) => g.relatedStatuses.includes(telemetry.system_status));
    return found?.id || EMERGENCY_GUIDES[0].id;
  }, [telemetry.system_status]);

  const [selectedGuideId, setSelectedGuideId] = useState<string>(matchedGuide);
  const [editingContacts, setEditingContacts] = useState(false);
  const [draftContacts, setDraftContacts] = useState<EmergencyContact[]>(contacts);
  const [validationError, setValidationError] = useState<string | null>(null);

  const activeGuide =
    EMERGENCY_GUIDES.find((g) => g.id === selectedGuideId) || EMERGENCY_GUIDES[0];

  const handleStartEdit = () => {
    setDraftContacts(contacts);
    setValidationError(null);
    setEditingContacts(true);
  };

  const handleUpdateDraft = (
    id: string,
    field: keyof EmergencyContact,
    value: string
  ) => {
    setDraftContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const c of draftContacts) {
      if ((c.name.trim() && !c.phone.trim()) || (!c.name.trim() && c.phone.trim())) {
        setValidationError(
          `Please enter both Name and Phone Number for "${c.role}", or leave both empty.`
        );
        return;
      }
      if (c.phone.trim() && !/^[+0-9()\-\s]{6,20}$/.test(c.phone.trim())) {
        setValidationError(`Phone number format looks invalid for "${c.role}".`);
        return;
      }
    }
    setValidationError(null);
    await saveContacts(draftContacts);
    setEditingContacts(false);
  };

  const configuredContacts = contacts.filter((c) => c.name.trim() && c.phone.trim());
  const primaryContact =
    configuredContacts.find((c) => c.priority === 'PRIMARY') || configuredContacts[0];
  const secondaryContact =
    configuredContacts.find((c) => c.id !== primaryContact?.id && c.priority === 'SECONDARY') ||
    configuredContacts.find((c) => c.id !== primaryContact?.id);

  return (
    <div className="space-y-6">
      <div
        className={`kingdom-card p-5 ${
          telemetry.system_status === 'SUSPECTED_BURST'
            ? 'border-[#991B1B] bg-[#FEE2E2]'
            : 'bg-[#FBF3DF]'
        }`}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <LifeBuoy className="h-5 w-5 text-[#B91C1C]" />
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Emergency Assistance &amp; Homeowner Response Centre
              </h1>
              <SystemStatusBadge status={telemetry.system_status} />
              {telemetry.simulated && <SimulatedTag />}
            </div>
            <p className="mt-1.5 text-xs text-[#634A32]">
              Clear response guides and administrator-verified click-to-call contacts. FlowBalance
              never invents contact names or phone numbers and never dials contacts automatically.
            </p>
          </div>

          <div className="kingdom-inset grid grid-cols-2 gap-3 p-3 font-mono text-[11px] sm:grid-cols-4">
            <div>
              <span className="block text-[9px] text-[#634A32]">INLET / OUTLET</span>
              <span className="font-bold text-[#125EAB]">
                {telemetry.inlet_flow.toFixed(1)} / {telemetry.outlet_flow.toFixed(1)} L/m
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-[#634A32]">EST. LOSS</span>
              <span className="font-bold text-[#B45309]">
                {telemetry.estimated_water_loss.toFixed(2)} L
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-[#634A32]">VALVE CMD</span>
              <span className="font-bold text-[#2A1D12]">
                {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CLOSE SENT' : 'OPEN'}
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-[#634A32]">TIMESTAMP</span>
              <span className="text-[#2A1D12]">{formatDateTime(telemetry.timestamp)}</span>
            </div>
          </div>
        </div>

        {primaryContact && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#D9C08C] pt-4">
            <span className="text-xs font-bold text-[#2A1D12]">Quick Call:</span>
            <a
              href={`tel:${primaryContact.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
            >
              <Phone className="h-3.5 w-3.5" />
              Primary: {primaryContact.name} ({primaryContact.role}) — {primaryContact.phone}
            </a>
            {secondaryContact && (
              <a
                href={`tel:${secondaryContact.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3.5 py-2 text-xs font-semibold text-[#2A1D12]"
              >
                <Phone className="h-3.5 w-3.5 text-[#125EAB]" />
                Secondary: {secondaryContact.name} ({secondaryContact.role}) —{' '}
                {secondaryContact.phone}
              </a>
            )}
          </div>
        )}
      </div>

      {/* 1. Emergency Contact Management */}
      <div className="kingdom-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9C08C] pb-3.5">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              1. Administrator-Configured Emergency Contacts
            </h2>
            <p className="text-xs text-[#634A32]">
              All contact names and phone numbers must be entered and verified by your building
              administrator.
            </p>
          </div>

          {!editingContacts && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-3 py-1.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Contacts
            </button>
          )}
        </div>

        {editingContacts ? (
          <form onSubmit={handleSaveContacts} className="mt-4 space-y-4">
            {validationError && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs text-[#7F1D1D]">
                {validationError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {draftContacts.map((contact) => (
                <div key={contact.id} className="kingdom-inset space-y-2.5 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2A1D12]">{contact.role}</span>
                    <select
                      aria-label={`${contact.role} priority`}
                      value={contact.priority}
                      onChange={(e) =>
                        handleUpdateDraft(
                          contact.id,
                          'priority',
                          e.target.value as 'PRIMARY' | 'SECONDARY'
                        )
                      }
                      className="rounded-lg border border-[#7D5128] bg-white px-2 py-0.5 font-mono text-[10px] font-bold"
                    >
                      <option value="PRIMARY">PRIMARY</option>
                      <option value="SECONDARY">SECONDARY</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Verified Contact Name"
                      value={contact.name}
                      onChange={(e) => handleUpdateDraft(contact.id, 'name', e.target.value)}
                      className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5 text-xs text-[#2A1D12]"
                    />
                    <input
                      type="tel"
                      placeholder="Phone (e.g. +1 555 0148)"
                      value={contact.phone}
                      onChange={(e) => handleUpdateDraft(contact.id, 'phone', e.target.value)}
                      className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5 text-xs text-[#2A1D12]"
                    />
                  </div>
                  <input
                    type="email"
                    placeholder="Optional Email Address"
                    value={contact.email}
                    onChange={(e) => handleUpdateDraft(contact.id, 'email', e.target.value)}
                    className="w-full rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5 text-xs text-[#2A1D12]"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingContacts(false)}
                className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3.5 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
              >
                <Save className="h-3.5 w-3.5" />
                Save Verified Contacts
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {contacts.map((contact) => {
              const isConfigured = Boolean(contact.name.trim() && contact.phone.trim());
              return (
                <div key={contact.id} className="kingdom-inset flex flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#2A1D12]">{contact.role}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                          contact.priority === 'PRIMARY'
                            ? 'bg-[#4E331B] text-[#F5C542]'
                            : 'bg-[#D9C08C] text-[#2A1D12]'
                        }`}
                      >
                        {contact.priority}
                      </span>
                    </div>

                    {isConfigured ? (
                      <div className="mt-2 space-y-1 text-xs">
                        <p className="flex items-center gap-1.5 font-bold text-[#2A1D12]">
                          <UserCheck className="h-3.5 w-3.5 text-[#166534]" />
                          {contact.name}
                        </p>
                        <p className="font-mono font-semibold text-[#125EAB]">{contact.phone}</p>
                        {contact.email && (
                          <p className="text-[11px] text-[#634A32]">{contact.email}</p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-2.5 text-xs text-[#634A32]">
                        Not configured — click &ldquo;Edit Contacts&rdquo; to enter an
                        administrator-verified contact.
                      </p>
                    )}
                  </div>

                  {isConfigured && (
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#14532D] bg-[#166534] px-3 py-2 text-xs font-bold text-white hover:bg-[#15803D]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Tap to Call
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Problem-Specific Emergency Response Guides (A–H) */}
      <div className="kingdom-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3.5">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2A1D12]">
              2. Problem-Specific Response Guides (A–H)
            </h2>
            <p className="text-xs text-[#634A32]">
              Plain-language emergency instructions for homeowners and facility staff
            </p>
          </div>
          <BookOpen className="h-4 w-4 text-[#7D5128]" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-1.5">
            {EMERGENCY_GUIDES.map((guide) => {
              const isActiveMatch = guide.relatedStatuses.includes(telemetry.system_status);
              const isSelected = guide.id === activeGuide.id;

              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedGuideId(guide.id)}
                  className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm'
                      : 'border-[#D9C08C] bg-[#EFE0BC]/75 text-[#2A1D12] hover:border-[#7D5128]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                        guide.severity === 'CRITICAL'
                          ? 'bg-[#D92D20] text-white'
                          : guide.severity === 'WARNING'
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#125EAB] text-white'
                      }`}
                    >
                      {guide.code}
                    </span>
                    <span>{guide.title}</span>
                  </span>
                  {isActiveMatch && (
                    <span className="rounded-full bg-[#D92D20] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                      CURRENT
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="kingdom-inset space-y-4 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                    activeGuide.severity === 'CRITICAL'
                      ? 'bg-[#D92D20] text-white'
                      : activeGuide.severity === 'WARNING'
                      ? 'bg-[#D97706] text-white'
                      : 'bg-[#125EAB] text-white'
                  }`}
                >
                  GUIDE {activeGuide.code}
                </span>
                <h3 className="font-display text-base font-bold text-[#2A1D12]">
                  {activeGuide.title}
                </h3>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#634A32]">
                Severity: {activeGuide.severity}
              </span>
            </div>

            <div className="space-y-3 text-sm leading-relaxed">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#125EAB]">
                  What Happened
                </h4>
                <p className="mt-1 text-[#2A1D12]">{activeGuide.whatHappened}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] p-3 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-[#166534]">
                    What the System Knows
                  </h4>
                  <p className="mt-1 text-[#14532D]">{activeGuide.whatSystemKnows}</p>
                </div>

                <div className="rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-3 text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-[#92400E]">
                    What the System Cannot Confirm
                  </h4>
                  <p className="mt-1 text-[#78350F]">{activeGuide.whatSystemCannotConfirm}</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
                  Immediate Recommended Actions
                </h4>
                <ol className="mt-2 space-y-2">
                  {activeGuide.immediateActions.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-[#D9C08C] bg-[#FBF3DF] p-2.5 text-xs text-[#2A1D12]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4E331B] font-mono text-[11px] font-bold text-[#F5C542]">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
                <div className="rounded-xl border border-[#D9C08C] bg-[#FBF3DF] p-3 text-xs">
                  <h4 className="font-bold text-[#2A1D12]">Who Should Be Contacted</h4>
                  <p className="mt-1 text-[#634A32]">{activeGuide.whoToContact}</p>
                </div>
                <div className="rounded-xl border border-[#D9C08C] bg-[#FBF3DF] p-3 text-xs">
                  <h4 className="font-bold text-[#2A1D12]">
                    When Professional Maintenance Is Required
                  </h4>
                  <p className="mt-1 text-[#634A32]">{activeGuide.whenProfessionalRequired}</p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs text-[#7F1D1D]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
                <span>
                  <strong>Electrical Safety Rule:</strong> Never touch wet electrical adapters,
                  outlets, relay boards, or ESP32 power supplies during a leak or burst.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="kingdom-card flex items-start gap-2.5 p-3.5 text-xs text-[#634A32]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
        <span>
          FlowBalance assists emergency response with clear telemetry and guidance; physical
          isolation and licensed plumbing repair remain essential for major pipeline events.
        </span>
      </div>
    </div>
  );
};
