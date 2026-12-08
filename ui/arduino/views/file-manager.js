function FileManagerView(state, emit) {
  const { isConnected, selectedFiles } = state

  const boardSelected = selectedFiles.filter(f => f.source === 'board')
  const diskSelected  = selectedFiles.filter(f => f.source === 'disk')
  const anySelected   = boardSelected.length > 0 || diskSelected.length > 0

  let boardFullPath = 'No board connected'
  let diskFullPath = state.diskNavigationRoot
    ? `${state.diskNavigationRoot}${state.diskNavigationPath}`
    : 'No default path selected'

  if (isConnected) {
    boardFullPath = `${state.connectedPort}${state.boardNavigationPath}`
  }

  function DeviceHeader({ source, fullPath, icon }) {
    const sourceSelected = source === 'board' ? boardSelected : diskSelected
    const sourceFiles = state[`${source}Files`]
    const selectionActive = sourceSelected.length > 0
    const allSelected = sourceFiles.length > 0 && sourceSelected.length === sourceFiles.length

    const allowOpen   = canEdit({ selectedFiles: sourceSelected })
    const allowRename = sourceSelected.length === 1 && selectedFiles.length === 1
    const allowDelete = sourceSelected.length > 0

    const wantsSelectAll = !allSelected && sourceSelected.length <= 1
    const checkboxButton = wantsSelectAll
      ? html`<button class="header-checkbox" onclick=${() => emit('select-all-by-source', source)} data-tooltip="Select all" aria-label="Select all">
          <img class="icon" src="media/checked_inactive.svg" />
        </button>`
      : html`<button class="header-checkbox" onclick=${() => emit('clear-selection-by-source', source)} data-tooltip="Deselect all" aria-label="Deselect all">
          <img class="icon" src="media/clear-checked.svg" />
        </button>`

    const defaultButtons = html`
      <button disabled=${source === 'board' && !isConnected} onclick=${() => emit('create-folder', source)} data-tooltip="New folder" aria-label="New folder">
        <img class="icon" src="media/new-folder.svg" />
      </button>
      <button disabled=${source === 'board' && !isConnected} onclick=${() => emit('create-file', source)} data-tooltip="New file" aria-label="New file">
        <img class="icon" src="media/new-file.svg" />
      </button>
      ${checkboxButton}
    `

    const selectionButtons = html`
      <button disabled=${!allowOpen} onclick=${() => emit('open-selected-files')} data-tooltip="Open" aria-label="Open">
        <img class="icon" src="media/open.svg" />
      </button>
      <button disabled=${!allowRename} onclick=${() => emit('rename-file', source, sourceSelected[0])} data-tooltip="Rename" aria-label="Rename">
        <img class="icon" src="media/rename_v2.svg" />
      </button>
      <button disabled=${!allowDelete} onclick=${() => emit('remove-files', source)} data-tooltip="Delete" aria-label="Delete">
        <img class="icon" src="media/delete.svg" />
      </button>
      ${checkboxButton}
    `

    return html`
      <div class="device-header ${selectionActive ? 'selection-active' : ''}">
        <img class="icon" src="media/${icon}" />
        <div class="text${(!state.diskNavigationRoot && source === 'disk') || (!state.isConnected && source === 'board') ? ' text--warning' : ''}" style="cursor: default">
          <span>${fullPath}</span>
        </div>
        ${selectionActive ? selectionButtons : defaultButtons}
      </div>
    `
  }

  return html`
    <div class="working-area">
      ${Toolbar(state, emit)}
      <div id="file-manager" class="${anySelected ? 'has-selection' : ''}">
        <div id="board-files">
          ${DeviceHeader({
            source: 'board',
            fullPath: boardFullPath,
            icon: isConnected ? 'board.svg' : 'disconnect.svg'
          })}
          ${BoardFileList(state, emit)}
        </div>
        ${FileActions(state, emit, anySelected && isConnected)}
        <div id="disk-files">
          ${DeviceHeader({
            source: 'disk',
            fullPath: diskFullPath,
            icon: 'computer.svg'
          })}
          ${DiskFileList(state, emit)}
        </div>
      </div>
    </div>
  `
}
