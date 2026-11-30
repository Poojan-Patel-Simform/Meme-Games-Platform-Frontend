/** A labelled native checkbox. */
export function CheckboxField({
  label,
  ...inputProps
}: Omit<React.ComponentProps<'input'>, 'type'> & { label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" {...inputProps} />
      {label}
    </label>
  );
}
