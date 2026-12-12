import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";

export interface LanguageSummary {
  slug: string;
  name: string;
  nativeName: string;
  description: string;
  accentGradient: string;
  iconEmoji: string;
  totalTopics: number;
  completedTopics: number;
  sampleNative: string;
  sampleEnglish: string;
}

export default function LanguageCard({ lang }: { lang: LanguageSummary }) {
  const pct =
    lang.totalTopics > 0
      ? Math.round((lang.completedTopics / lang.totalTopics) * 100)
      : 0;

  return (
    <Link
      href={`/languages/${lang.slug}`}
      className="kid-card-hover p-6 flex flex-col justify-between group relative overflow-hidden"
    >
      <div
        className={`h-2.5 w-full rounded-full bg-gradient-to-r ${lang.accentGradient} mb-4`}
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full">
              <BookOpen className="w-3.5 h-3.5" />
              {lang.totalTopics} School Modules
            </span>
            <h3 className="font-display text-2xl font-bold text-indigo-950 mt-3">
              {lang.name}{" "}
              <span className="text-xl font-bold text-pink-600">
                ({lang.nativeName})
              </span>
            </h3>
          </div>
          <span className="text-4xl group-hover:scale-125 group-hover:rotate-6 transition-transform">
            {lang.iconEmoji}
          </span>
        </div>

        <p className="text-sm text-indigo-900/75 mt-2 leading-relaxed">
          {lang.description}
        </p>

        {/* Mandatory Bilingual Sample Pill */}
        <div className="mt-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200/80 p-3 flex items-center justify-between gap-2">
          <span className="text-xl font-bold text-indigo-950">
            {lang.sampleNative}
          </span>
          <span className="text-xs font-extrabold text-amber-800 bg-white px-2.5 py-1 rounded-xl border border-amber-200">
            {lang.sampleEnglish}
          </span>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-indigo-100">
        {lang.completedTopics > 0 ? (
          <div className="mb-3">
            <div className="flex justify-between text-xs font-bold text-emerald-700 mb-1">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {lang.completedTopics}/
                {lang.totalTopics} Passed
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between font-display font-bold text-indigo-700 group-hover:text-pink-600 transition-colors">
          <span>Open {lang.name} Roadmap</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
        </div>
      </div>
    </Link>
  );
}
