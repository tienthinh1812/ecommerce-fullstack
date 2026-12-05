import { inputClass, areaClass } from "./styles";

const Fields = ({ definitions, data }) => definitions.map(([name, label, type]) => (
    <label key={name} className="block text-sm text-gray-500">{label}
        {type === "textarea"
            ? <textarea name={name} defaultValue={data[name] ?? ""} rows="3" className={areaClass} />
            : <input name={name} defaultValue={data[name] ?? ""}
                inputMode={type === "number" ? "numeric" : type === "decimal" ? "decimal" : "text"}
                className={inputClass} />}
    </label>
));

export default Fields;
