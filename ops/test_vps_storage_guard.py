import unittest
from pathlib import Path
from unittest.mock import patch
import vps_storage_guard as guard

class StorageGuardTests(unittest.TestCase):
    def setUp(self):
        for mock in (patch.object(guard, "UUID", "expected-uuid"), patch.dict(guard.os.environ, {"LEONIDA_SSD_MOUNT": "/mnt/test"})):
            mock.start()
            self.addCleanup(mock.stop)
    def test_local_development_unchanged(self):
        with patch.object(guard, "on_vps", return_value=False), patch.object(guard.subprocess, "check_output") as check:
            guard.require_vps_storage("/tmp/local-build")
            check.assert_not_called()

    def test_wrong_or_missing_mount_fails_closed(self):
        with patch.object(guard, "on_vps", return_value=True):
            for result in ("", "unexpected ext4", guard.UUID + " xfs"):
                with self.subTest(result=result), patch.object(guard.subprocess, "check_output", return_value=result):
                    with self.assertRaisesRegex(SystemExit, "stopped before writing"):
                        guard.require_vps_storage("/tmp/build")

    def test_permissions_fail_closed(self):
        with patch.object(guard, "on_vps", return_value=True), patch.object(guard.subprocess, "check_output", return_value=guard.UUID+" ext4"), patch.object(Path, "is_mount", return_value=True), patch.object(Path, "resolve", side_effect=PermissionError("denied")):
            with self.assertRaisesRegex(SystemExit, "denied"):
                guard.require_vps_storage(guard.ROOT / "test")

if __name__ == "__main__":
    unittest.main()
