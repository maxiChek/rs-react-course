import { useState } from 'react';

export function TestErrorButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered from Error Boundary button');
  }

  return (
    <button type="button" className="trigger-error-button" onClick={() => setShouldThrow(true)}>
      Trigger test error
    </button>
  );
}
