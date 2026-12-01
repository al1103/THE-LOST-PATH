# PRE38 — Làm rõ góp ý không chặn trước thực thi

Không thay scope/phươngpháp/sốphépđo hoặc ngưỡng. Claude38PASS có6lưuý,nay chốt cáchđọc/output:

1. Ba frames nghĩa là ba BỘ KHUNG CỬA front/inner/rear,không3renderframes. MộtcreateWorld, mộtscene.updateMatrixWorld(true),khôngrender/updategame.
2. Theo source `side=-1` đặt jamb--1 ởXnhỏ, `side=+1` đặt jamb-1 ởXlớn. VerifyactualcenterXordering; nếu sai báoUNSUPPORTED,khôngđảotên/tựfallback. Houseorientation/unit-scale test giữ1e-9.
3. Clearance .01 mỗi cạnh (width/height trừ.02), thickness.07 là ASSUMPTIONS củaPRE,khôngsốđothực hoặc hằngsốARCH bắtbuộc. Gắn nhãnassumptionsngaytrongdata/report. InputDoorSpec chỉ đềxuất,chưaactualleaf hoặcfit/swingPASS.
4. RawJSON ghép đủ trongmộtmeasurement;protocolchunk cóseq0-based,total,data; mỗi data≤12000characters vàsha256whole trướcemit. Tổngchunks finite≤100 vàraw≤180000characters,outputbudget đủ60000tokens. Dữliệu thực dựkiếnnhỏhơnnhiều; nếu vượtguardoutput thì báo giới hạn/khôngrerunmeasurement. GiữfullresultRAM trướcdisplaysummary nhưPRE35;khôngtruncate.
5. Audit input SHA256 tách biệt, đúng64hex: `45d5381d02925dddbf02fd710084ec8426f3f65e3d9a8419184b29fa8cefd83d`.
6. Checklist tối thiểu khi đầy đủ:meta/guardBefore/guardAfter/actualinventory/house;doorways3×(pieces4+walls2)=18namedmeshrecords,floorobjects3→21distinctmeshrecords; clearintervals/inputassumptions/unsupported;graph5nodes/8directededges/5dedupsegments/15rayrecords;8floorqueries;disposed/limitations. 12framepieces làTỔNGba khung,không12piecesmỗi khung. INVALID/UNSUPPORTED bộphận nàophảighirõNOTRUN phầnphụthuộc,khôngbịadatađểđủsố.

RootghiPASS/hash/freshguardtrước07dispatch. Khôngnguồn/scene/actor/cameraC/state/graphmutation/Gate.
