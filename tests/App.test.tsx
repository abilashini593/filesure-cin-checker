import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';

describe('FileSure CIN & LLPIN Checker UI', () => {
  it('keeps Validate button disabled for empty and whitespace-only input', async () => {
    const user = userEvent.setup();
    render(<App />);

    const validateBtn = screen.getByRole('button', { name: /Validate Identifiers/i });
    expect(validateBtn).toBeDisabled();
    expect(screen.getByText(/Ready to validate your list/i)).toBeInTheDocument();

    const textarea = screen.getByLabelText(/Paste CINs and LLPINs/i);
    await user.type(textarea, '   \n\n  ');
    expect(validateBtn).toBeDisabled();
    expect(screen.getByTestId('input-count')).toHaveTextContent('0 identifiers');
  });

  it('loads sample data, validates mixed entries, filters, searches, and shows no-match state', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Load Sample/i }));
    const validateBtn = screen.getByRole('button', { name: /Validate Identifiers/i });
    expect(validateBtn).toBeEnabled();

    await user.click(validateBtn);

    await waitFor(() => {
      expect(screen.getByText('Validation Results')).toBeInTheDocument();
    });

    // Summary shows complete dataset counts
    expect(screen.getByText(/Summary of complete processed dataset/i)).toBeInTheDocument();
    expect(screen.getByText(/duplicate entries/i)).toBeInTheDocument();

    // Filter to LLPs
    await user.click(screen.getByRole('tab', { name: /LLPs/i }));
    expect(screen.getAllByText('AAA-1234').length).toBeGreaterThan(0);

    // Search with no matches
    const searchInput = screen.getByLabelText(/Search validation results/i);
    await user.type(searchInput, 'ZZZZZZNOHIT');
    expect(screen.getByText(/No matching results/i)).toBeInTheDocument();

    // Reset filters
    await user.click(screen.getByRole('button', { name: /Reset filters/i }));
    expect(screen.getAllByText('L17110MH1973PLC019786').length).toBeGreaterThan(0);
  });

  it('keeps CSV export enabled when all entries are invalid and supports clipboard copy', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App />);
    const textarea = screen.getByLabelText(/Paste CINs and LLPINs/i);
    await user.type(textarea, 'INVALID1\nBAD-99');
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    await waitFor(() => {
      expect(screen.getByText('Validation Results')).toBeInTheDocument();
    });

    const csvBtn = screen.getByRole('button', { name: /Download CSV/i });
    expect(csvBtn).toBeEnabled();

    const copyBtn = screen.getByRole('button', { name: /Copy Results/i });
    await user.click(copyBtn);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText(/Copied 2 rows as tab-separated values/i)).toBeInTheDocument();
  });

  it('paginates results at 50 entries per page', async () => {
    const user = userEvent.setup();
    render(<App />);

    const lines = Array.from({ length: 65 }, (_, i) => `AAA-${String(1000 + i)}`);
    const textarea = screen.getByLabelText(/Paste CINs and LLPINs/i);
    await user.click(textarea);
    await user.paste(lines.join('\n'));

    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    await waitFor(() => {
      expect(screen.getByText(/50 results per page/i)).toBeInTheDocument();
    });

    const nextBtn = screen.getByRole('button', { name: /Next/i });
    await user.click(nextBtn);
    expect(screen.getByText(/51–65 of 65/i)).toBeInTheDocument();
  });

  it('clears results and input cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Load Sample/i }));
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    await waitFor(() => {
      expect(screen.getByText('Validation Results')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /^Clear$/i }));
    expect(screen.getByText(/Ready to validate your list/i)).toBeInTheDocument();
  });
});
