'use client';
import { useActionState, useState } from 'react';
import { cancelMyOrderAction } from '@/features/account/actions';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/modals/ConfirmModal';

export function CancelOrderButton({ orderNo }: { orderNo: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(cancelMyOrderAction, undefined);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Cancel order</Button>
      {state?.message && !state.ok && <p role="alert" className="w-full text-sm text-chili-600">{state.message}</p>}
      <ConfirmModal open={open} onClose={() => setOpen(false)} title="Cancel this order?" confirmLabel="Yes, cancel order" tone="danger" pending={pending}
        body={<>Order <b>{orderNo}</b> will be cancelled. This cannot be undone.</>}
        form={<><input type="hidden" name="orderNo" value={orderNo} /></>} action={(fd) => { action(fd); setOpen(false); }} />
    </>
  );
}
