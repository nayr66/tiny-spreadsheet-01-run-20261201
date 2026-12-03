# tiny-spreadsheet v2

Evaluator spreadsheet mungil untuk subset formula SPEC: formula diterjemahkan
ke ekspresi JS, error dilempar sebagai nilai, siklus dideteksi saat evaluasi.
Sumber dikemas Brotli di berkas `p`, dimuat oleh `main.ts`.
Divalidasi terhadap generator + evaluator referensi kit: fuzz 100 set /
68.915 sel tanpa selisih, practice 1.000.000 (10/10), deterministik.
