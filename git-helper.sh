#!/bin/bash
# Git Helper Script for Knowledge Hub
# Usage: bash git-helper.sh [command] [args]
# Example: bash git-helper.sh save "Added new feature"

case "$1" in
  "save"|"commit")
    # Save current work with a message
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh save \"Your commit message\""
      exit 1
    fi
    git add -A
    git commit -m "$2"
    echo "✓ Changes saved!"
    ;;

  "snapshot")
    # Create a quick snapshot with timestamp
    TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
    git add -A
    git commit -m "Snapshot: $TIMESTAMP"
    echo "✓ Snapshot created: $TIMESTAMP"
    ;;

  # ============================================
  # BRANCH COMMANDS
  # ============================================

  "branch"|"new-branch")
    # Create a new branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh branch <branch-name>"
      echo ""
      echo "Examples:"
      echo "  bash git-helper.sh branch feature/user-auth"
      echo "  bash git-helper.sh branch bugfix/graph-connections"
      echo "  bash git-helper.sh branch experiment/new-ui"
      exit 1
    fi
    git branch "$2"
    echo "✓ Branch created: $2"
    echo "  Use 'bash git-helper.sh switch $2' to switch to it"
    ;;

  "switch")
    # Switch to a branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh switch <branch-name>"
      echo ""
      echo "Available branches:"
      git branch
      exit 1
    fi
    git switch "$2"
    echo "✓ Switched to: $2"
    ;;

  "create-switch"|"cs")
    # Create and switch to a new branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh create-switch <branch-name>"
      echo ""
      echo "This creates a new branch AND switches to it immediately."
      exit 1
    fi
    git switch -c "$2"
    echo "✓ Created and switched to: $2"
    ;;

  "merge")
    # Merge a branch into current branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh merge <branch-name>"
      echo ""
      echo "Available branches to merge:"
      git branch
      exit 1
    fi
    CURRENT=$(git branch --show-current)
    echo "Will merge '$2' into '$CURRENT'"
    read -p "Continue? (y/N): " confirm
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
      git merge "$2"
      echo "✓ Merged $2 into $CURRENT"
    else
      echo "Cancelled"
    fi
    ;;

  "delete-branch")
    # Delete a branch (safely)
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh delete-branch <branch-name>"
      echo ""
      echo "Branches:"
      git branch
      exit 1
    fi
    git branch -d "$2" 2>/dev/null
    if [ $? -eq 0 ]; then
      echo "✓ Branch deleted: $2"
    else
      echo "⚠ Branch not deleted. It may have unmerged changes."
      echo "  Use 'git branch -D $2' to force delete"
    fi
    ;;

  "rename-branch")
    # Rename current branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh rename-branch <new-name>"
      exit 1
    fi
    git branch -m "$2"
    echo "✓ Branch renamed to: $2"
    ;;

  "branches")
    # List all branches with info
    echo "=== Local Branches ==="
    git branch -vv
    echo ""
    echo "=== Branch Map ==="
    git log --oneline --graph --all -15
    ;;

  # ============================================
  # BACKUP COMMANDS
  # ============================================

  "backup")
    # Create a backup branch from current state
    if [ -z "$2" ]; then
      BACKUP_NAME="backup-$(date +"%Y-%m-%d_%H-%M")"
    else
      BACKUP_NAME="backup-$2"
    fi
    git branch "$BACKUP_NAME"
    echo "✓ Backup branch created: $BACKUP_NAME"
    ;;

  # ============================================
  # UNDO/RESTORE COMMANDS
  # ============================================

  "undo")
    # Undo last commit but keep changes
    git reset --soft HEAD~1
    echo "✓ Last commit undone (changes preserved)"
    ;;

  "discard")
    # Discard all uncommitted changes
    read -p "⚠ Discard all uncommitted changes? (y/N): " confirm
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
      git checkout -- .
      git clean -fd
      echo "✓ All uncommitted changes discarded"
    else
      echo "Cancelled"
    fi
    ;;

  "history"|"log")
    # Show commit history with branches
    git log --oneline -20 --graph --all
    ;;

  "diff")
    # Show changes
    git diff
    ;;

  "status")
    # Show status
    git status
    ;;

  "restore")
    # Restore a specific file from last commit
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh restore <file-path>"
      exit 1
    fi
    git checkout -- "$2"
    echo "✓ File restored: $2"
    ;;

  "goto")
    # Go to a specific commit
    if [ -z "$2" ]; then
      echo "Recent commits:"
      git log --oneline -10
      echo ""
      echo "Usage: bash git-helper.sh goto <commit-hash>"
      exit 1
    fi
    git checkout "$2"
    echo "✓ Now at commit: $2"
    echo "  Use 'git switch master' or 'git switch <branch>' to return"
    ;;

  # ============================================
  # WORKFLOW SHORTCUTS
  # ============================================

  "feature")
    # Start a new feature branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh feature <feature-name>"
      echo ""
      echo "Example: bash git-helper.sh feature user-authentication"
      exit 1
    fi
    BRANCH_NAME="feature/$2"
    git switch -c "$BRANCH_NAME"
    echo "✓ Created and switched to feature branch: $BRANCH_NAME"
    ;;

  "bugfix")
    # Start a new bugfix branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh bugfix <bug-name>"
      echo ""
      echo "Example: bash git-helper.sh bugfix graph-connections"
      exit 1
    fi
    BRANCH_NAME="bugfix/$2"
    git switch -c "$BRANCH_NAME"
    echo "✓ Created and switched to bugfix branch: $BRANCH_NAME"
    ;;

  "experiment")
    # Start a new experiment branch
    if [ -z "$2" ]; then
      echo "Usage: bash git-helper.sh experiment <experiment-name>"
      echo ""
      echo "Example: bash git-helper.sh experiment new-ui-layout"
      exit 1
    fi
    BRANCH_NAME="experiment/$2"
    git switch -c "$BRANCH_NAME"
    echo "✓ Created and switched to experiment branch: $BRANCH_NAME"
    ;;

  "done")
    # Finish current feature branch - merge to master
    CURRENT=$(git branch --show-current)
    if [ "$CURRENT" = "master" ]; then
      echo "You're already on master. Nothing to merge."
      exit 1
    fi
    echo "Current branch: $CURRENT"
    echo "This will:"
    echo "  1. Commit any pending changes"
    echo "  2. Switch to master"
    echo "  3. Merge $CURRENT into master"
    read -p "Continue? (y/N): " confirm
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
      git add -A
      git commit -m "Complete work on $CURRENT" 2>/dev/null
      git switch master
      git merge "$CURRENT"
      echo "✓ Merged $CURRENT into master"
      read -p "Delete branch $CURRENT? (y/N): " delete_branch
      if [ "$delete_branch" = "y" ] || [ "$delete_branch" = "Y" ]; then
        git branch -d "$CURRENT"
        echo "✓ Branch $CURRENT deleted"
      fi
    else
      echo "Cancelled"
    fi
    ;;

  *)
    echo "Git Helper Script"
    echo "================="
    echo ""
    echo "Current Branch: $(git branch --show-current)"
    echo ""
    echo "=== COMMIT COMMANDS ==="
    echo "  save <message>      - Commit changes with a message"
    echo "  snapshot            - Quick commit with timestamp"
    echo ""
    echo "=== BRANCH COMMANDS ==="
    echo "  branch <name>       - Create a new branch"
    echo "  switch <name>       - Switch to a branch"
    echo "  create-switch <n>   - Create and switch to new branch"
    echo "  merge <name>        - Merge branch into current"
    echo "  delete-branch <n>   - Delete a branch"
    echo "  rename-branch <n>   - Rename current branch"
    echo "  branches            - List all branches with map"
    echo ""
    echo "=== WORKFLOW SHORTCUTS ==="
    echo "  feature <name>      - Create feature/<name> branch"
    echo "  bugfix <name>       - Create bugfix/<name> branch"
    echo "  experiment <name>   - Create experiment/<name> branch"
    echo "  done                - Merge current branch to master"
    echo "  backup [name]       - Create backup branch"
    echo ""
    echo "=== UNDO/RESTORE ==="
    echo "  undo                - Undo last commit (keep changes)"
    echo "  discard             - Discard all uncommitted changes"
    echo "  restore <file>      - Restore file from last commit"
    echo "  goto <hash>         - Go to a specific commit"
    echo ""
    echo "=== INFO ==="
    echo "  history             - Show commit history with branches"
    echo "  diff                - Show uncommitted changes"
    echo "  status              - Show working tree status"
    ;;
esac
