// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "@supabase/functions-js";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const VALID_CABANG = ['WARR', 'WARD', 'WADY', 'WARA', 'WART', 'WARY'];

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const body = await req.json();
    const {
      nama_file,
      file_tanggal,
      cabang,
      storage_path,
      uploaded_by,
      replace_existing,
      file_size,
    } = body;

    // ── Validasi input wajib ──────────────────────────────
    if (!nama_file || !file_tanggal || !cabang || !storage_path) {
      return jsonResponse({
        success: false,
        error: "nama_file, file_tanggal, cabang, dan storage_path wajib diisi"
      }, 400);
    }

    // ── Validasi ukuran file ──────────────────────────────
    if (file_size && file_size > MAX_FILE_SIZE_BYTES) {
      return jsonResponse({
        success: false,
        error: "Ukuran file melebihi batas maksimal 10MB"
      }, 400);
    }

    // ── Validasi format tanggal ───────────────────────────
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(file_tanggal)) {
      return jsonResponse({
        success: false,
        error: "Format tanggal tidak valid. Gunakan YYYY-MM-DD"
      }, 400);
    }

    // ── Validasi cabang ───────────────────────────────────
    if (!VALID_CABANG.includes(cabang)) {
      return jsonResponse({
        success: false,
        error: `Cabang tidak valid. Pilih salah satu: ${VALID_CABANG.join(', ')}`
      }, 400);
    }

    // ── Init Supabase client ──────────────────────────────
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // ── Cek duplicate berdasarkan nama_file ───────────────
    const { data: existingByName } = await supabase
      .from("uploaded_files")
      .select("id, storage_path, cabang, file_tanggal, nama_file")
      .eq("nama_file", nama_file)
      .maybeSingle();

    if (existingByName && !replace_existing) {
      return jsonResponse({
        success: false,
        duplicate: true,
        duplicate_type: "nama_file",
        error: `File dengan nama "${nama_file}" sudah ada.`,
      }, 409);
    }

    // ── Cek duplicate berdasarkan cabang + tanggal ────────
    const { data: existingByDate } = await supabase
      .from("uploaded_files")
      .select("id, nama_file, storage_path")
      .eq("cabang", cabang)
      .eq("file_tanggal", file_tanggal)
      .maybeSingle();

    if (existingByDate && !replace_existing) {
      return jsonResponse({
        success: false,
        duplicate: true,
        duplicate_type: "cabang_tanggal",
        existing_file: existingByDate.nama_file,
        error: `Sudah ada file untuk cabang ${cabang} pada tanggal ${file_tanggal}: "${existingByDate.nama_file}"`,
      }, 409);
    }

    // ── Handle replace: hapus data lama ──────────────────
    const toDeleteList = [existingByName, existingByDate].filter(
      (item, idx, arr): item is NonNullable<typeof item> =>
        Boolean(item) && arr.findIndex(other => other?.id === item?.id) === idx
    );

    if (toDeleteList.length > 0 && replace_existing) {
      console.log("Menghapus data lama:", toDeleteList.map(t => t.id));

      const storagePaths = toDeleteList
        .map(t => t.storage_path)
        .filter((p): p is string => Boolean(p));

      if (storagePaths.length > 0) {
        const { error: storageDeleteError } = await supabase.storage
          .from("excel-files")
          .remove(storagePaths);

        if (storageDeleteError) {
          console.error("Gagal hapus storage lama:", storageDeleteError.message);
        }
      }

      for (const oldItem of toDeleteList) {
        const { error: dbDeleteError } = await supabase
          .from("uploaded_files")
          .delete()
          .eq("id", oldItem.id);

        if (dbDeleteError) {
          console.error("Gagal hapus DB lama:", dbDeleteError.message);
        }
      }

      console.log("Data lama berhasil dihapus");
    }

    // ── Resolve uploaded_by ───────────────────────────────
    const resolvedUploadedBy =
      uploaded_by && uploaded_by !== "null" && uploaded_by !== ""
        ? uploaded_by
        : null;

    // ── Insert metadata file baru ─────────────────────────
    const { data: newFile, error: insertError } = await supabase
      .from("uploaded_files")
      .insert({
        nama_file:         nama_file,
        file_tanggal:      file_tanggal,
        cabang:            cabang,
        storage_path:      storage_path,
        uploaded_by:       resolvedUploadedBy,
        storage_confirmed: true,
      })
      .select("id")
      .single();

    if (insertError || !newFile) {
      // ── Rollback: hapus file dari storage ────────────────
      console.error("Insert gagal, rollback storage:", insertError?.message);
      await supabase.storage
        .from("excel-files")
        .remove([storage_path]);

      return jsonResponse({
        success: false,
        error: "Gagal simpan metadata: " + insertError?.message
      }, 400);
    }

    console.log("File berhasil disimpan, id:", newFile.id);

    return jsonResponse({
      success:  true,
      file_id:  newFile.id,
      message:  "File berhasil disimpan",
    });

  } catch (err) {
    console.error("Unexpected error:", err);
    return jsonResponse({ success: false, error: String(err) }, 500);
  }
});

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}