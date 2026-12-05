const inputClass = "w-full h-12 border border-gray-300 mt-1 px-3 bg-white focus:outline-1 focus:border-red-500 disabled:bg-gray-100";
const areaClass = "w-full border border-gray-300 mt-1 px-3 py-2 bg-white focus:outline-1 focus:border-red-500 disabled:bg-gray-100";
const primaryButton = "px-6 h-11 bg-black text-white hover:bg-red-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-black";
const outlineButton = "px-4 h-10 border border-gray-300 hover:bg-gray-100 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
const dangerButton = "px-6 h-11 bg-red-600 text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
const linkClass = "underline underline-offset-4 hover:text-red-500 transition";

const badgeClass = (tone) => `inline-block px-2.5 py-0.5 text-xs font-medium ${{
    good: "bg-green-50 text-green-700",
    muted: "bg-gray-100 text-gray-600",
    bad: "bg-red-50 text-red-600",
    wait: "bg-amber-50 text-amber-700"
}[tone] ?? "bg-gray-100 text-gray-600"}`;

export { inputClass, areaClass, primaryButton, outlineButton, dangerButton, linkClass, badgeClass };
