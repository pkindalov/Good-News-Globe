import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink,
  Calendar,
  MapPin,
  Languages,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button"; // Assuming you have a shadcn Button
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Assuming you have shadcn Select
import { NewsArticle as ServiceNewsArticle } from "@/interfaces/news-article";

type NewsArticle = ServiceNewsArticle & {
  sentiment?: "positive" | "neutral" | "negative";
};

interface NewsCardProps {
  article: NewsArticle;
}

// Google Translate supports these codes
const TARGET_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "bg", name: "Bulgarian" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "hi", name: "Hindi" },
  { code: "zh-CN", name: "Chinese" },
  { code: "ar", name: "Arabic" },
];

export const NewsCard: React.FC<NewsCardProps> = ({ article }) => {
  const [selectedLang, setSelectedLang] = useState<string>("en");

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const sentimentLabel =
    article.sentiment ??
    (typeof article.sentimentScore === "number"
      ? article.sentimentScore > 0
        ? "positive"
        : article.sentimentScore < 0
        ? "negative"
        : "neutral"
      : "positive");

  const badgeClass =
    sentimentLabel === "positive"
      ? "badge-mint"
      : sentimentLabel === "negative"
      ? "bg-destructive/10 text-destructive"
      : "badge-peach";

  const badgeText =
    sentimentLabel.charAt(0).toUpperCase() + sentimentLabel.slice(1) + " News";

  // --- THE GOOGLE TRANSLATE LOGIC ---
  const handleGoogleTranslate = () => {
    // We combine title and description
    const textToTranslate = `${article.title}\n\n${article.description || ""}`;

    // Construct the official Google Translate URL
    // sl=auto (Source Language Auto)
    // tl=${selectedLang} (Target Language)
    // text=... (The content)
    const url = `https://translate.google.com/?sl=auto&tl=${selectedLang}&text=${encodeURIComponent(
      textToTranslate
    )}`;

    // Open in new tab
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Card className="group h-full flex flex-col transition-all duration-300 hover:shadow-hover hover:-translate-y-1 bg-card shadow-card border-0">
      {article.urlToImage && (
        <div className="rounded-t-lg overflow-hidden shrink-0 relative">
          <div className="h-1 bg-sand absolute top-0 w-full z-10"></div>
          <img
            src={article.urlToImage}
            alt={article.title}
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}

      <CardHeader className="pb-3 flex-shrink-0">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant="secondary" className={badgeClass}>
            {badgeText}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />
            {article.country ?? "Global"}
          </div>
        </div>

        <h3 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors">
          {article.title}
        </h3>
      </CardHeader>

      <CardContent className="pt-0 pb-4 flex-grow">
        <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
          {article.description}
        </p>

        {/* --- TRANSLATION CONTROLS --- */}
        <div className="mt-4 pt-4 border-t border-border/50 flex items-center gap-2">
          <div className="w-[110px]">
            <Select value={selectedLang} onValueChange={setSelectedLang}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Lang" />
              </SelectTrigger>
              <SelectContent>
                {TARGET_LANGUAGES.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1 flex-1"
            onClick={handleGoogleTranslate}
          >
            <Languages className="w-3 h-3" />
            Translate
            <ArrowRight className="w-3 h-3 ml-auto opacity-50" />
          </Button>
        </div>
      </CardContent>

      <CardFooter className="pt-0 pb-4 mt-auto flex items-center justify-between mx-6 px-0 border-t-0">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(article.publishedAt)}</span>
          <span>•</span>
          <span className="font-medium truncate max-w-[80px]">
            {article.source}
          </span>
        </div>

        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
        >
          Read Original
          <ExternalLink className="w-3 h-3" />
        </a>
      </CardFooter>
    </Card>
  );
};

export default NewsCard;
