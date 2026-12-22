import { listAgents, listMedia } from "@/lib/aragon/admin-db";
import { formToken, requireAdmin } from "@/lib/aragon/session";
import { Desk } from "../../_components/desk";
import { PostForm } from "../../_components/post-form";

export default async function NewPostPage() {
  const admin = await requireAdmin();
  const [agents, images] = await Promise.all([listAgents(), listMedia()]);
  return (
    <Desk admin={admin} title="Write a post">
      <PostForm
        formToken={formToken(admin.token)}
        agents={agents}
        images={images}
        values={{
          title: "", excerpt: "", pillar: "build-log", tags: "", author_type: "craig", agent: "", stream: "",
          body: "", hero_image: "", og_image: "", win: false, post_date: "",
        }}
      />
    </Desk>
  );
}
