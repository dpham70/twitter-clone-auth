import { FileText, Heart, MessageSquare, Repeat2 } from "lucide-react";
import { Button } from "../ui/button";

interface ProfileTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tweetCount: number;
  replyCount: number;
  likeCount: number;
  retweetCount: number;
}

export default function ProfileTabs({
  activeTab,
  onTabChange,
  tweetCount,
  replyCount,
  likeCount,
  retweetCount,
}: ProfileTabsProps) {
  const tabs = [
    {
      id: "posts",
      label: "Posts",
      icon: FileText,
      count: tweetCount,
    },
    {
      id: "replies",
      label: "Replies",
      icon: MessageSquare,
      count: replyCount,
    },
    {
      id: "likes",
      label: "Likes",
      icon: Heart,
      count: likeCount,
    },
    {
      id: "retweets",
      label: "Retweets",
      icon: Repeat2,
      count: retweetCount,
    },
  ];

  return (
    <div className="@container border-b border-border">
      <div className="flex">
        {tabs.map((tab, key) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <Button
              variant="ghost"
              key={key}
              className={`flex-1 min-w-0 rounded-none border-b-2 px-1 h-14 @xl:h-11 @xl:px-2.5 ${
                isActive
                  ? "border-b-4 border-black-400 text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => onTabChange(tab.id)}
            >
              <div className="flex flex-col items-center @xl:flex-row @xl:space-x-2">
                <Icon className="hidden w-4 h-4 @xl:block" />
                <span className="font-medium">{tab.label}</span>
                <span className="text-sm text-muted-foreground">
                  {tab.count}
                </span>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
