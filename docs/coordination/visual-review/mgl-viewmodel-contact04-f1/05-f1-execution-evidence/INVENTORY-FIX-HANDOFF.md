# CONTACT04-F1 — inventory helper fix, WAIT_ROOT_FRESH_BINDING

Actualinvocation01 NodeExit1/0.065960s,2026-12-03T08:23:59.606006→08:23:59.671935UTC. SourceGuard parsed54 metadata then inventory helper produced wrong paths: recursion relativized each intermediate list repeatedly. This is a harness traversal bug,not actual source/inventory drift. Pythonwrapper before/after proves54metadata/41inventory unchanged; rawstdout/stderr/result and Nodefault result kept.

Nodeexecuted sourceGuard but no framecheck/factoryimports/mapstate/fixture/region/endpoint was evaluated:0states/0slots/0regions/0endpoints/0factory,432NOT-RUN. Therefore no completed numerical stage is being repeated.

Fix changes only inventory helper: recurse with full absolute paths,then strip ROOT prefix and sort once. inventory-fix.patch+inventory-fix-proof.json provide exactpatch andinversebyteproof; every other byte,shape/axes/fixtures/bounds/tolerances/counters/deadlines/loader/oracles remains unchanged. Before snapshot evaluator.run01-before-inventory-fix.mjs SHA b60623f4… retained. All original evaluator lines were read back, including lost147–153 in a separate bounded read; losslessmetadata guard,loader/currentfactory rewrite,actualphysicsbytechecks,5/30+20CPU/15/whole50 deadlines and blockedoutput reviewed. No separateparse/compiler/test/probe/browser or evaluator run after fix.

WAIT_ROOT_FRESH_BINDING: Root must bind newharnessSHA and fresh runId before necessary invocation02. Root retains authority/manifest/physicsproof decision. No productionwrites/P1closure/Gate/SAFE.04FORMALSTOPRUN/STOPWRITE after fixhandoff.
