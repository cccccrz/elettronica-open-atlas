#!/usr/bin/env python3
"""Small, synthetic regression cases for stable code-example route keys."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('fast', Path(__file__).with_name('verify-fast.py'))
fast = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fast)


def chapter(id, *titles):
    return {'chapterId': id, 'codingExamples': [{'title': t} for t in titles]}


def check(*chapters, legacy=()):
    return fast.validate_code_titles({'chapterId': 'pilot'},
                                     {'chapters': list(chapters)},
                                     {'chapters': list(legacy)})


class CodeTitleTests(unittest.TestCase):
    def test_same_title_different_chapters(self):
        self.assertEqual(check(chapter('a', 'Demo'), chapter('b', 'Demo')),
                         {'code_groups': 2, 'coding_examples': 2})

    def test_duplicate_same_chapter(self):
        with self.assertRaisesRegex(ValueError, 'duplicate coding example title in chapter a'):
            check(chapter('a', 'Demo', 'Demo'))

    def test_blank_or_missing_title(self):
        for title in ('', '  \t', None, 4):
            with self.subTest(title=title), self.assertRaisesRegex(ValueError, 'nonempty string'):
                check(chapter('a', title))
        with self.assertRaisesRegex(ValueError, 'nonempty string'):
            check({'chapterId': 'a', 'codingExamples': [{}]})

    def test_empty_optional_group(self):
        self.assertEqual(check(chapter('a'), {'chapterId': 'b'}),
                         {'code_groups': 0, 'coding_examples': 0})

    def test_legacy_merge_preserves_authored_title_list(self):
        self.assertEqual(check(chapter('a', 'A'), legacy=[chapter('a', 'L'), chapter('b', 'L')]),
                         {'code_groups': 2, 'coding_examples': 2})

    def test_reorder_same_keys(self):
        self.assertEqual(check(chapter('a', 'First', 'Second')),
                         check(chapter('a', 'Second', 'First')))


if __name__ == '__main__':
    unittest.main()
