import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { classifyTask } from "./classifier.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const url = new URL(req.url);
    const pathParts = url.pathname.split("/").filter(Boolean);
    const taskId = pathParts[pathParts.length - 1];

    if (req.method === "POST") {
      const body = await req.json();
      const { title, description, assigned_to, due_date } = body;

      if (!title || !description) {
        return new Response(
          JSON.stringify({ error: "Title and description are required" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const classification = classifyTask(title, description);

      const { data: task, error } = await supabase
        .from("tasks")
        .insert({
          title,
          description,
          category: classification.category,
          priority: classification.priority,
          status: "pending",
          assigned_to,
          due_date,
          extracted_entities: classification.entities,
          suggested_actions: classification.actions,
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from("task_history").insert({
        task_id: task.id,
        action: "created",
        new_value: task,
        changed_by: assigned_to || "system",
      });

      return new Response(JSON.stringify(task), {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "GET" && taskId && taskId !== "tasks") {
      const { data: task, error } = await supabase
        .from("tasks")
        .select(`
          *,
          history:task_history(*)
        `)
        .eq("id", taskId)
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(task), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "GET") {
      const status = url.searchParams.get("status");
      const category = url.searchParams.get("category");
      const priority = url.searchParams.get("priority");
      const search = url.searchParams.get("search");
      const limit = parseInt(url.searchParams.get("limit") || "50");
      const offset = parseInt(url.searchParams.get("offset") || "0");

      let query = supabase
        .from("tasks")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (status) query = query.eq("status", status);
      if (category) query = query.eq("category", category);
      if (priority) query = query.eq("priority", priority);
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }

      const { data: tasks, error, count } = await query;

      if (error) throw error;

      return new Response(JSON.stringify({ tasks, total: count }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "PATCH" && taskId) {
      const body = await req.json();
      const { data: oldTask } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", taskId)
        .single();

      const { data: task, error } = await supabase
        .from("tasks")
        .update({ ...body, updated_at: new Date().toISOString() })
        .eq("id", taskId)
        .select()
        .single();

      if (error) throw error;

      const action = oldTask?.status !== task.status ? "status_changed" : "updated";

      await supabase.from("task_history").insert({
        task_id: taskId,
        action,
        old_value: oldTask,
        new_value: task,
        changed_by: body.changed_by || "system",
      });

      return new Response(JSON.stringify(task), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "DELETE" && taskId) {
      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", taskId);

      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});