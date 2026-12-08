import React, { useState, useEffect } from 'react';
import Modal from './common/Modal';
import Badge from './common/Badge';
import Button from './common/Button';
import { api } from '../api/client';
import { ClipboardList, ShieldAlert, CheckCircle, Calendar, UserCheck } from 'lucide-react';

export default function ExchangeAuditLogsModal({
  isOpen,
  onClose,
  exchangeId,
  exchangeTitle,
}) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && exchangeId) {
      setLoading(true);
      setError(null);
      api.getExchangeAuditLogs(exchangeId)
        .then((data) => {
          setLogs(data || []);
        })
        .catch((err) => {
          setError(err.message || 'Failed to fetch condition audit logs.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, exchangeId]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Exchange Condition Audit Trail"
      description={`Asset: "${exchangeTitle || 'Material Exchange'}"`}
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-6 text-xs text-slate-500">
            Loading cryptographic audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg">
            No inspection logs recorded yet. Logs are generated when peers verify the mutual OTP handshake.
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {logs.map((log) => {
              const isOwnerInspection = log.auditRole === 'OWNER_INSPECTION';
              return (
                <div
                  key={log.id}
                  className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    log.damageFlag
                      ? 'bg-red-50/70 border-red-200'
                      : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>{log.inspector?.name || 'Peer Inspector'}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({isOwnerInspection ? 'Owner inspected Offered Item' : 'Proposer inspected Target Item'})
                      </span>
                    </div>
                    <Badge variant={log.conditionGrade} />
                  </div>

                  {log.notes && (
                    <p className="text-slate-600 italic pl-5">
                      "{log.notes}"
                    </p>
                  )}

                  <div className="flex items-center justify-between pl-5 pt-1 border-t border-slate-100 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {new Date(log.createdAt).toLocaleString()}
                    </span>

                    {log.damageFlag ? (
                      <span className="flex items-center gap-1 text-red-700 font-semibold">
                        <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                        Damage Flagged (-25 Trust)
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        Verified Clean Condition (+5 Trust)
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close Audit Log
          </Button>
        </div>
      </div>
    </Modal>
  );
}
