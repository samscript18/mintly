export interface InputFormProps {
    label: string
    placeholder: string
    value?: string
    type?: string
    large?: boolean
    onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
}

export function InputForm({ label, placeholder, value, type, large, onChange }: InputFormProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-slate-600 font-medium text-sm">{label}</label>
            {large ? (
                <textarea
                    className={`input-base placeholder:text-slate-400 h-24 align-text-top`}
                    placeholder={placeholder}
                    value={value || ""}
                    onChange={onChange}
                />
            ) : (
                <input
                    className={`input-base placeholder:text-slate-400`}
                    type={type}
                    placeholder={placeholder}
                    value={value || ""}
                    onChange={onChange}
                />
            )}
        </div>
    )
}
