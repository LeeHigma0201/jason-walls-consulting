import { TopicPage, topicMetadata } from "@/components/services/TopicPage";
import { topic } from "@/lib/topics";

const t = topic("/ai-paperwork");
export const metadata = topicMetadata(t);

export default function Page() {
  return <TopicPage t={t} />;
}
