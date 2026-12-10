--[[
  StudioRelay for Roblox Studio
  Lets free AI chat sites (through the StudioRelay browser extension and StudioRelay Bridge) work in this place.

  Click Connect in the StudioRelay window. The plugin talks only to http://localhost:34880 (the bridge on your PC).
  Every change the AI makes is one Ctrl+Z step in Studio.
]]

local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")
local LogService = game:GetService("LogService")
local Selection = game:GetService("Selection")
local ChangeHistoryService = game:GetService("ChangeHistoryService")
local ScriptEditorService = game:GetService("ScriptEditorService")

if RunService:IsRunning() then return end   -- edit mode only

local BRIDGE = "http://localhost:34880"
local HEADERS = { ["Content-Type"] = "application/json", ["X-Relay-Plugin"] = "1" }
local MAX_TEXT = 60000

local alive = true
plugin.Unloading:Connect(function() alive = false end)

local function post(route, body)
	local ok, res = pcall(HttpService.RequestAsync, HttpService, {
		Url = BRIDGE .. route, Method = "POST", Headers = HEADERS,
		Body = HttpService:JSONEncode(body or {}),
	})
	if not ok then return nil, tostring(res) end
	if not res.Success then return nil, "HTTP " .. tostring(res.StatusCode) end
	if res.Body == nil or res.Body == "" then return {} end
	local okJ, data = pcall(HttpService.JSONDecode, HttpService, res.Body)
	if okJ then return data end
	return nil, "bad reply from bridge"
end

-- ---------- Output capture ----------
local outBuf = {}
local function kindOf(t)
	if t == Enum.MessageType.MessageError then return "ERROR" end
	if t == Enum.MessageType.MessageWarning then return "WARN" end
	if t == Enum.MessageType.MessageInfo then return "INFO" end
	return "PRINT"
end
LogService.MessageOut:Connect(function(message, messageType)
	table.insert(outBuf, os.date("%H:%M:%S") .. " [" .. kindOf(messageType) .. "] " .. string.sub(message, 1, 2000))
	if #outBuf > 300 then table.remove(outBuf, 1) end
end)

-- ---------- paths ----------
local function childNamed(parent, name)
	local c = parent:FindFirstChild(name)
	if c then return c end
	if parent == game then
		local ok, s = pcall(game.FindService, game, name)   -- FindService never creates a service
		if ok and typeof(s) == "Instance" then return s end
	end
	return nil
end

-- "ServerScriptService.Combat.Damage". Names that contain dots still work (the longest matching name wins).
local function walk(path)
	if type(path) ~= "string" then return nil end
	path = string.gsub(string.gsub(path, "^%s+", ""), "%s+$", "")
	path = string.gsub(path, "^game%.", "")
	if path == "" or path == "game" then return game end
	if path == "workspace" then return workspace end
	local parts = string.split(path, ".")
	local cur, i = game, 1
	while i <= #parts do
		local found, used = nil, 0
		for j = #parts, i, -1 do
			local name = table.concat(parts, ".", i, j)
			local c = childNamed(cur, name)
			if c then found, used = c, j - i + 1 break end
		end
		if not found then return nil, cur, table.concat(parts, ".", i) end
		cur = found
		i = i + used
	end
	return cur
end

local function pathOf(inst)
	if inst == game then return "game" end
	return inst:GetFullName()
end

local function need(path)
	local inst, last, missing = walk(path)
	if inst then return inst end
	if last then
		error(("Not found: '%s' has no child '%s'. Use tree path=%s to see what is there."):format(pathOf(last), tostring(missing), pathOf(last)), 0)
	end
	error("Give a path, like path=Workspace.Part", 0)
end

local function isScript(inst)
	return inst:IsA("LuaSourceContainer")
end

-- ---------- values ----------
local function num(t, i, k1, k2)
	local v = t[i]
	if v == nil then v = t[k1] end
	if v == nil and k2 then v = t[k2] end
	return tonumber(v) or 0
end

local function enumFrom(current, v)
	local name = string.match(tostring(v), "([%w_]+)$")
	for _, item in ipairs(current.EnumType:GetEnumItems()) do
		if item.Name == name or item.Value == tonumber(v) then return item end
	end
	error(("'%s' is not a %s"):format(tostring(v), tostring(current.EnumType)), 0)
end

local function color(v)
	if type(v) == "string" then
		if string.sub(v, 1, 1) == "#" then return Color3.fromHex(v) end
		return BrickColor.new(v).Color
	end
	local r, g, b = num(v, 1, "r", "R"), num(v, 2, "g", "G"), num(v, 3, "b", "B")
	if r > 1 or g > 1 or b > 1 then return Color3.fromRGB(r, g, b) end
	return Color3.new(r, g, b)
end

-- Turns a JSON value into the Roblox type the property already has.
local function convert(current, v, propName)
	local t = typeof(current)
	if t == "EnumItem" then return enumFrom(current, v) end
	if t == "Color3" then return color(v) end
	if t == "BrickColor" then
		if type(v) == "table" then return BrickColor.new(color(v)) end
		return BrickColor.new(v)
	end
	if t == "Instance" or (t == "nil" and type(v) == "string") then
		if type(v) == "string" then
			local inst = walk(v)
			if inst then return inst end
			if t == "Instance" then error(("%s: no instance at '%s'"):format(propName, v), 0) end
		end
		return v
	end
	if type(v) ~= "table" then
		if t == "Vector3" and type(v) == "number" then return Vector3.new(v, v, v) end
		return v
	end
	if t == "Vector3" then return Vector3.new(num(v, 1, "x", "X"), num(v, 2, "y", "Y"), num(v, 3, "z", "Z")) end
	if t == "Vector2" then return Vector2.new(num(v, 1, "x", "X"), num(v, 2, "y", "Y")) end
	if t == "UDim2" then return UDim2.new(num(v, 1, "xs"), num(v, 2, "xo"), num(v, 3, "ys"), num(v, 4, "yo")) end
	if t == "UDim" then return UDim.new(num(v, 1, "s"), num(v, 2, "o")) end
	if t == "NumberRange" then return NumberRange.new(num(v, 1, "min"), num(v, 2, "max")) end
	if t == "CFrame" then
		if #v >= 12 then return CFrame.new(table.unpack(v, 1, 12)) end
		local cf = CFrame.new(num(v, 1, "x"), num(v, 2, "y"), num(v, 3, "z"))
		if #v >= 6 then cf = cf * CFrame.Angles(math.rad(v[4]), math.rad(v[5]), math.rad(v[6])) end
		return cf
	end
	if t == "NumberSequence" then
		if type(v[1]) == "number" and #v == 2 then return NumberSequence.new(v[1], v[2]) end
		return NumberSequence.new(tonumber(v[1]) or 0)
	end
	if t == "ColorSequence" then
		if type(v[1]) == "table" and type(v[2]) == "table" then return ColorSequence.new(color(v[1]), color(v[2])) end
		return ColorSequence.new(color(v))
	end
	if t == "Rect" then return Rect.new(num(v, 1, "minx"), num(v, 2, "miny"), num(v, 3, "maxx"), num(v, 4, "maxy")) end
	return v
end

local function attrValue(v)
	if type(v) == "table" then
		if #v == 3 then return Vector3.new(v[1], v[2], v[3]) end
		if #v == 2 then return Vector2.new(v[1], v[2]) end
	end
	return v
end

local function applyProps(inst, props)
	if type(props) ~= "table" then return {} end
	local errs = {}
	local parentValue = nil
	for k, v in pairs(props) do
		if k == "Attributes" and type(v) == "table" then
			for an, av in pairs(v) do
				local ok, e = pcall(inst.SetAttribute, inst, an, attrValue(av))
				if not ok then table.insert(errs, "Attribute " .. an .. ": " .. tostring(e)) end
			end
		elseif k == "Tags" and type(v) == "table" then
			for _, tag in ipairs(v) do inst:AddTag(tostring(tag)) end
		elseif k == "Parent" then
			parentValue = v   -- set last, after the other properties
		elseif k == "Source" and isScript(inst) then
			table.insert(errs, "Source: use the write tool for script source")
		else
			local okGet, current = pcall(function() return inst[k] end)
			if not okGet then
				table.insert(errs, k .. ": " .. inst.ClassName .. " has no property " .. k)
			else
				local okSet, e = pcall(function() inst[k] = convert(current, v, k) end)
				if not okSet then table.insert(errs, k .. ": " .. tostring(e)) end
			end
		end
	end
	if parentValue ~= nil then
		local p = walk(parentValue)
		if p then inst.Parent = p else table.insert(errs, "Parent: no instance at " .. tostring(parentValue)) end
	end
	return errs
end

local function fmt(v)
	local t = typeof(v)
	if t == "Instance" then return pathOf(v) end
	if t == "Vector3" then return ("[%g, %g, %g]"):format(v.X, v.Y, v.Z) end
	if t == "Vector2" then return ("[%g, %g]"):format(v.X, v.Y) end
	if t == "Color3" then return ("[%d, %d, %d]"):format(math.round(v.R * 255), math.round(v.G * 255), math.round(v.B * 255)) end
	if t == "UDim2" then return ("[%g, %g, %g, %g]"):format(v.X.Scale, v.X.Offset, v.Y.Scale, v.Y.Offset) end
	if t == "CFrame" then
		local rx, ry, rz = v:ToOrientation()
		return ("pos [%g, %g, %g] rot [%g, %g, %g]"):format(v.X, v.Y, v.Z, math.deg(rx), math.deg(ry), math.deg(rz))
	end
	if t == "EnumItem" then return v.Name end
	if t == "string" then return string.format("%q", string.sub(v, 1, 300)) end
	return tostring(v)
end

local COMMON = {
	"Name", "ClassName", "Parent", "Archivable",
	"Position", "Size", "Orientation", "CFrame", "Pivot", "Anchored", "CanCollide", "CanTouch", "CanQuery", "Transparency", "Color", "Material", "Shape", "Reflectance", "Massless",
	"PrimaryPart", "WorldPivot", "MeshId", "TextureID", "Texture", "Face",
	"Enabled", "Disabled", "RunContext", "Value", "Visible", "Text", "TextColor3", "TextSize", "Font", "TextScaled",
	"BackgroundColor3", "BackgroundTransparency", "AnchorPoint", "ZIndex", "LayoutOrder", "Image", "ResetOnSpawn",
	"Brightness", "Range", "SoundId", "Volume", "Looped", "Playing", "AnimationId",
	"Health", "MaxHealth", "WalkSpeed", "JumpPower", "Team", "TeamColor",
	"ClockTime", "Ambient", "OutdoorAmbient", "FogEnd", "Gravity",
}

-- ---------- tools ----------
local function treeText(root, depth)
	local lines, count = {}, 0
	local function add(inst, level)
		if count >= 400 then return end
		count += 1
		local kids = inst:GetChildren()
		local extra = ""
		if level >= depth and #kids > 0 then extra = ("  (+%d children)"):format(#kids) end
		table.insert(lines, string.rep("  ", level) .. inst.Name .. " [" .. inst.ClassName .. "]" .. extra)
		if level < depth then
			for _, c in ipairs(kids) do add(c, level + 1) end
		end
	end
	if root == game then
		table.insert(lines, "game [DataModel]")
		local services = { "Workspace", "Players", "Lighting", "MaterialService", "ReplicatedFirst", "ReplicatedStorage", "ServerScriptService",
			"ServerStorage", "StarterGui", "StarterPack", "StarterPlayer", "Teams", "SoundService", "TextChatService" }
		for _, n in ipairs(services) do
			local ok, s = pcall(game.FindService, game, n)
			if ok and s then add(s, 1) end
		end
	else
		add(root, 0)
	end
	if count >= 400 then table.insert(lines, "...(stopped at 400 items; use a deeper path or a smaller depth)") end
	return table.concat(lines, "\n")
end

local function getSource(s)
	local ok, src = pcall(ScriptEditorService.GetEditorSource, ScriptEditorService, s)
	if ok and type(src) == "string" then return src end
	return s.Source
end

local function setSource(s, src)
	local ok = pcall(ScriptEditorService.UpdateSourceAsync, ScriptEditorService, s, function() return src end)
	if not ok then s.Source = src end
end

local function countLines(s)
	local _, n = string.gsub(s, "\n", "")
	return n + (string.sub(s, -1) == "\n" and 0 or 1)
end

local TOOLS = {}

function TOOLS.tree(c)
	local root = need(c.path or "game")
	local depth = math.clamp(tonumber(c.depth) or (root == game and 1 or 2), 0, 10)
	return treeText(root, depth)
end

function TOOLS.read(c)
	local s = need(c.path)
	if not isScript(s) then error(pathOf(s) .. " is a " .. s.ClassName .. ", not a script", 0) end
	local src = getSource(s)
	return ("-- %s [%s], %d lines\n%s"):format(pathOf(s), s.ClassName, countLines(src), src)
end

function TOOLS.write(c)
	if type(c.source) ~= "string" then error("write needs the source code on the lines after the #relay line", 0) end
	local inst, last, missing = walk(c.path)
	local created = false
	if not inst then
		if not last or string.find(missing or "", ".", 1, true) then
			error("The parent of " .. tostring(c.path) .. " does not exist. Create it first.", 0)
		end
		local class = c.class or c.classname or "Script"
		if class ~= "Script" and class ~= "LocalScript" and class ~= "ModuleScript" then error("class must be Script, LocalScript or ModuleScript", 0) end
		inst = Instance.new(class)
		inst.Name = missing
		inst.Parent = last
		created = true
	elseif not isScript(inst) then
		error(pathOf(inst) .. " is a " .. inst.ClassName .. ", not a script", 0)
	end
	setSource(inst, c.source)
	return ("%s %s [%s], %d lines."):format(created and "Created" or "Updated", pathOf(inst), inst.ClassName, countLines(c.source))
end

function TOOLS.edit(c)
	local s = need(c.path)
	if not isScript(s) then error(pathOf(s) .. " is not a script", 0) end
	if type(c.find) ~= "string" or c.find == "" then error("edit needs text to find", 0) end
	local src, find = getSource(s), c.find
	local a, b = string.find(src, find, 1, true)
	if not a then
		-- forgive differences in trailing spaces / line endings
		local norm = function(x) return (string.gsub(string.gsub(x, "\r", ""), "[ \t]+\n", "\n")) end
		src, find = norm(src), norm(find)
		a, b = string.find(src, find, 1, true)
		if not a then error("The find text was not found in " .. pathOf(s) .. ". Read the script again and copy the text exactly.", 0) end
	end
	if string.find(src, find, b + 1, true) then error("The find text appears more than once. Include more surrounding lines so it is unique.", 0) end
	local new = string.sub(src, 1, a - 1) .. (c.replace or "") .. string.sub(src, b + 1)
	setSource(s, new)
	return ("Edited %s (now %d lines)."):format(pathOf(s), countLines(new))
end

function TOOLS.create(c)
	local class = c.class or c.classname
	if not class then error("create needs class=", 0) end
	local parent = need(c.parent or "Workspace")
	local ok, inst = pcall(Instance.new, class)
	if not ok then error("Can't create a '" .. tostring(class) .. "': " .. tostring(inst), 0) end
	if c.name then inst.Name = c.name end
	local props = c.properties or {}
	local errs = applyProps(inst, props)
	if props.Parent == nil then inst.Parent = parent end
	local msg = "Created " .. pathOf(inst) .. " [" .. class .. "]."
	if #errs > 0 then msg ..= "\nProblems: " .. table.concat(errs, "; ") end
	return msg
end

function TOOLS.set(c)
	local inst = need(c.path)
	if type(c.properties) ~= "table" then error("set needs a JSON body of properties", 0) end
	local errs = applyProps(inst, c.properties)
	local msg = "Updated " .. pathOf(inst) .. "."
	if #errs > 0 then msg ..= "\nProblems: " .. table.concat(errs, "; ") end
	return msg
end

function TOOLS.get(c)
	local inst = need(c.path)
	local lines = { pathOf(inst) .. " [" .. inst.ClassName .. "]" }
	for _, p in ipairs(COMMON) do
		if p ~= "ClassName" then
			local ok, v = pcall(function() return inst[p] end)
			if ok and v ~= nil then table.insert(lines, "  " .. p .. " = " .. fmt(v)) end
		end
	end
	local attrs = inst:GetAttributes()
	if next(attrs) then
		table.insert(lines, "  Attributes:")
		for k, v in pairs(attrs) do table.insert(lines, "    " .. k .. " = " .. fmt(v)) end
	end
	local tags = inst:GetTags()
	if #tags > 0 then table.insert(lines, "  Tags: " .. table.concat(tags, ", ")) end
	table.insert(lines, ("  Children: %d"):format(#inst:GetChildren()))
	return table.concat(lines, "\n")
end

function TOOLS.delete(c)
	local inst = need(c.path)
	if inst == game or inst.Parent == game then error("Refusing to delete a service", 0) end
	local p = pathOf(inst)
	inst:Destroy()
	return "Deleted " .. p .. "."
end

function TOOLS.run(c)
	if type(c.code) ~= "string" or c.code == "" then error("run needs Luau code on the lines after #relay run", 0) end
	local fn, err
	if loadstring then
		fn, err = loadstring(c.code, "=relay")
		if not fn then error("Syntax error: " .. tostring(err), 0) end
	else
		-- No loadstring: wrap the code in a throwaway ModuleScript and require it.
		local m = Instance.new("ModuleScript")
		m.Name = "StudioRelayRun"
		m.Source = "return function()\n" .. c.code .. "\nend"
		local okReq, f = pcall(require, m)
		m:Destroy()
		if not okReq or type(f) ~= "function" then error("Syntax error: " .. tostring(f), 0) end
		fn = f
	end
	local printed = {}
	local function out(prefix)
		return function(...)
			local parts = {}
			for i = 1, select("#", ...) do parts[i] = tostring((select(i, ...))) end
			table.insert(printed, prefix .. table.concat(parts, " "))
		end
	end
	local env = setmetatable({ print = out(""), warn = out("WARN: ") }, { __index = getfenv(1) })
	setfenv(fn, env)
	local results = table.pack(pcall(fn))
	local lines = {}
	for _, l in ipairs(printed) do table.insert(lines, l) end
	if not results[1] then
		table.insert(lines, "ERROR: " .. tostring(results[2]))
		error(table.concat(lines, "\n"), 0)
	end
	if results.n > 1 then
		local r = {}
		for i = 2, results.n do r[#r + 1] = fmt(results[i]) end
		table.insert(lines, "Returned: " .. table.concat(r, ", "))
	end
	if #lines == 0 then return "Ran OK (no output)." end
	return table.concat(lines, "\n")
end

function TOOLS.find(c)
	local q = string.lower(tostring(c.query or ""))
	local class = c.class or c.classname
	local hits = {}
	local roots = { workspace, game:GetService("ReplicatedStorage"), game:GetService("ServerScriptService"), game:GetService("ServerStorage"),
		game:GetService("StarterGui"), game:GetService("StarterPlayer"), game:GetService("StarterPack"), game:GetService("Lighting"),
		game:GetService("ReplicatedFirst"), game:GetService("SoundService") }
	for _, r in ipairs(roots) do
		for _, d in ipairs(r:GetDescendants()) do
			if (q == "" or string.find(string.lower(d.Name), q, 1, true)) and (not class or d:IsA(class)) then
				table.insert(hits, pathOf(d) .. " [" .. d.ClassName .. "]")
				if #hits >= 80 then break end
			end
		end
		if #hits >= 80 then break end
	end
	if #hits == 0 then return "Nothing found." end
	return table.concat(hits, "\n") .. (#hits >= 80 and "\n...(first 80 matches)" or "")
end

function TOOLS.output(c)
	local n = math.clamp(tonumber(c.lines) or 60, 1, 300)
	local from = math.max(1, #outBuf - n + 1)
	if #outBuf == 0 then return "Output is empty." end
	return table.concat(outBuf, "\n", from, #outBuf)
end

function TOOLS.selection()
	local sel = Selection:Get()
	if #sel == 0 then return "Nothing is selected." end
	local lines = {}
	for _, s in ipairs(sel) do table.insert(lines, pathOf(s) .. " [" .. s.ClassName .. "]") end
	return table.concat(lines, "\n")
end

local CHANGES = { write = true, edit = true, create = true, set = true, delete = true, run = true }

local function execute(cmd)
	local tool = TOOLS[cmd.tool]
	if not tool then return { ok = false, text = "Unknown tool " .. tostring(cmd.tool) } end
	local rec
	if CHANGES[cmd.tool] then rec = ChangeHistoryService:TryBeginRecording("StudioRelay " .. cmd.tool) end
	local ok, res = pcall(tool, cmd)
	if rec then
		ChangeHistoryService:FinishRecording(rec, ok and Enum.FinishRecordingOperation.Commit or Enum.FinishRecordingOperation.Cancel)
	end
	res = tostring(res)
	if #res > MAX_TEXT then res = string.sub(res, 1, MAX_TEXT) .. "\n...(cut)" end
	return { ok = ok, text = res }
end

-- ---------- window ----------
local toolbar = plugin:CreateToolbar("StudioRelay")
local button = toolbar:CreateButton("StudioRelay", "Connect free AI chat sites to Studio", "")
button.ClickableWhenViewportHidden = true

local info = DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Float, false, false, 280, 200, 240, 160)
local widget = plugin:CreateDockWidgetPluginGui("StudioRelay", info)
widget.Title = "StudioRelay"
button.Click:Connect(function() widget.Enabled = not widget.Enabled end)
widget:GetPropertyChangedSignal("Enabled"):Connect(function() button:SetActive(widget.Enabled) end)

local frame = Instance.new("Frame")
frame.Size = UDim2.fromScale(1, 1)
frame.BackgroundColor3 = Color3.fromRGB(30, 32, 38)
frame.BorderSizePixel = 0
frame.Parent = widget
local pad = Instance.new("UIPadding")
for _, k in ipairs({ "PaddingTop", "PaddingBottom", "PaddingLeft", "PaddingRight" }) do pad[k] = UDim.new(0, 12) end
pad.Parent = frame
local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0, 8)
layout.SortOrder = Enum.SortOrder.LayoutOrder
layout.Parent = frame

local function label(order, size, colorValue, bold)
	local l = Instance.new("TextLabel")
	l.LayoutOrder = order
	l.Size = UDim2.new(1, 0, 0, size + 6)
	l.AutomaticSize = Enum.AutomaticSize.Y
	l.BackgroundTransparency = 1
	l.TextXAlignment = Enum.TextXAlignment.Left
	l.TextWrapped = true
	l.TextSize = size
	l.Font = bold and Enum.Font.GothamBold or Enum.Font.Gotham
	l.TextColor3 = colorValue
	l.Text = ""
	l.Parent = frame
	return l
end

local statusLabel = label(1, 14, Color3.fromRGB(235, 235, 240), true)
local codeLabel = label(2, 13, Color3.fromRGB(227, 194, 122), false)
local hintLabel = label(3, 12, Color3.fromRGB(150, 155, 165), false)
local connectBtn = Instance.new("TextButton")
connectBtn.LayoutOrder = 4
connectBtn.Size = UDim2.new(1, 0, 0, 34)
connectBtn.BackgroundColor3 = Color3.fromRGB(0, 162, 255)
connectBtn.TextColor3 = Color3.new(1, 1, 1)
connectBtn.Font = Enum.Font.GothamBold
connectBtn.TextSize = 14
connectBtn.AutoButtonColor = true
connectBtn.Parent = frame
Instance.new("UICorner", connectBtn).CornerRadius = UDim.new(0, 8)
local lastLabel = label(5, 12, Color3.fromRGB(150, 155, 165), false)

-- ---------- connection ----------
local connected = plugin:GetSetting("StudioRelayConnect") == true
local bridgeUp, extUp, lastTool = false, false, ""

local function refreshUi(pairCode, paired)
	connectBtn.Text = connected and "Disconnect" or "Connect"
	connectBtn.BackgroundColor3 = connected and Color3.fromRGB(70, 74, 84) or Color3.fromRGB(0, 162, 255)
	if not connected then
		statusLabel.Text = "Not connected"
		codeLabel.Text = ""
		hintLabel.Text = "Start the bridge (Start Bridge.bat), then click Connect."
	elseif not bridgeUp then
		statusLabel.Text = "Waiting for StudioRelay Bridge…"
		codeLabel.Text = ""
		hintLabel.Text = "Double-click Start Bridge.bat. If Studio asks to allow HTTP requests to localhost, click Allow."
	else
		statusLabel.Text = extUp and "Connected: the extension is online" or "Connected to the bridge"
		codeLabel.Text = pairCode and ("Pair code: " .. pairCode) or ""
		hintLabel.Text = paired and "Open a free AI chat site, type your task and click Start session in the StudioRelay panel."
			or "Click the StudioRelay icon in your browser and type the pair code."
	end
	lastLabel.Text = lastTool
end

connectBtn.MouseButton1Click:Connect(function()
	connected = not connected
	plugin:SetSetting("StudioRelayConnect", connected)
	bridgeUp = false
	refreshUi()
end)

task.spawn(function()
	local fails = 0
	while alive do
		if connected then
			local data = post("/plugin/poll", { place = game.Name })
			if data then
				fails = 0
				bridgeUp = true
				extUp = data.extension == true
				for _, c in ipairs(data.commands or {}) do
					task.spawn(function()
						local res = execute(c.cmd or {})
						lastTool = ("Last: %s %s — %s"):format(tostring(c.cmd and c.cmd.tool), tostring(c.cmd and (c.cmd.path or c.cmd.parent or "") or ""), res.ok and "ok" or "error")
						refreshUi(data.pairCode, data.paired)
						local _, err = post("/plugin/result?id=" .. tostring(c.id), res)
						if err then post("/plugin/result?id=" .. tostring(c.id), { ok = false, text = "Result could not be sent: " .. err }) end
					end)
				end
				refreshUi(data.pairCode, data.paired)
				task.wait(0.25)
			else
				fails += 1
				bridgeUp = false
				refreshUi()
				task.wait(math.min(5, 0.5 * fails))
			end
		else
			task.wait(0.5)
		end
	end
end)

refreshUi()
