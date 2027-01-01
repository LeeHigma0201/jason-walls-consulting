import { TopicPage, topicMetadata } from "@/components/services/TopicPage";
import { topic } from "@/lib/topics";

const t = topic("/found");
export const metadata = topicMetadata(t);

export default function Page() {
  return <TopicPage t={t} />;
}
