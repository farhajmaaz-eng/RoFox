-- RoFox Studio Plugin (server plugin script). Build with Rojo or copy into Plugins folder.
local HttpService = game:GetService("HttpService")
local BASE = "http://127.0.0.1:34872"
local toolbar = plugin:CreateToolbar("RoFox")
local button = toolbar:CreateButton("RoFoxPanel", "Open RoFox panel", "rbxassetid://4458901886")
local widget = plugin:CreateDockWidgetPluginGui("RoFoxPanel", DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Right, false, false, 300, 320, 260, 200))
widget.Title = "RoFox"
local frame = Instance.new("Frame"); frame.Size = UDim2.fromScale(1,1); frame.BackgroundColor3 = Color3.fromRGB(17,20,23); frame.Parent = widget
local function label(y, text) local l=Instance.new("TextLabel"); l.Position=UDim2.new(0,10,0,y); l.Size=UDim2.new(1,-20,0,20); l.Text=text; l.TextColor3=Color3.fromRGB(232,237,242); l.BackgroundTransparency=1; l.TextXAlignment=Enum.TextXAlignment.Left; l.Parent=frame; return l end
label(8, "RoFox bridge token (from RoFox native host):")
local box = Instance.new("TextBox"); box.Position=UDim2.new(0,10,0,32); box.Size=UDim2.new(1,-20,0,28); box.PlaceholderText="paste token…"; box.Text=plugin:GetSetting("RoFoxToken") or ""; box.Parent=frame
local save = Instance.new("TextButton"); save.Position=UDim2.new(0,10,0,68); save.Size=UDim2.new(1,-20,0,28); save.Text="Save token & send Studio info"; save.Parent=frame
local status = label(104, "Status: not connected"); status.Size=UDim2.new(1,-20,0,60); status.TextWrapped=true
local inbox = label(168, "Research from RoFox:"); inbox.Size=UDim2.new(1,-20,0,120); inbox.TextWrapped=true; inbox.TextYAlignment=Enum.TextYAlignment.Top
local function headers() return {["X-RoFox-Token"]=plugin:GetSetting("RoFoxToken") or "", ["Content-Type"]="application/json"} end
local function request(method, path, body)
	local ok,res = pcall(function() return HttpService:RequestAsync({Url=BASE..path, Method=method, Headers=headers(), Body=body and HttpService:JSONEncode(body) or nil}) end)
	return ok and res.Success, ok and res or tostring(res)
end
save.MouseButton1Click:Connect(function()
	plugin:SetSetting("RoFoxToken", box.Text)
	local services={} for _,s in ipairs(game:GetChildren()) do table.insert(services, s.ClassName) end
	local ok = request("POST","/studio-info",{placeId=game.PlaceId, name=game.Name, placeVersion=game.PlaceVersion, services=services})
	status.Text = ok and "Status: connected — Studio info sent to RoFox" or "Status: bridge unreachable / wrong token (401). Is RoFox bridge running?"
end)
button.Click:Connect(function() widget.Enabled = not widget.Enabled end)
task.spawn(function() while true do
	if plugin:GetSetting("RoFoxToken") then
		local ok, res = request("GET","/poll")
		if ok and type(res)=="table" and res.Body then
			local msgs = HttpService:JSONDecode(res.Body); local lines={}
			for _,m in ipairs(msgs) do if m.from=="rofox" then table.insert(lines, tostring(m.data.text or "").." "..tostring(m.data.url or "")) end end
			if #lines>0 then inbox.Text = "Research from RoFox:\n"..table.concat(lines,"\n") end
		end
	end
	task.wait(5) end end)
